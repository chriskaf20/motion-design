"""Extrait de Lubumbashi depuis Overture Maps (S3 public, lectures partielles HTTP Range).
Lit le pied de chaque fichier Parquet, garde les groupes de lignes dont la bbox croise la zone,
puis filtre ligne à ligne. Usage : python3 scripts/fetch_overture.py <theme/type> [...]
Sortie : data/raw/overture_<type>.parquet
"""
import sys, io, re, urllib.request, concurrent.futures as cf
import pyarrow as pa, pyarrow.parquet as pq, pyarrow.compute as pc

HOST = "https://overturemaps-us-west-2.s3.amazonaws.com"
REL = "release/2026-12-16.0"
W, S, E, N = 27.40, -11.74, 27.56, -11.58          # zone de Lubumbashi

def get(url, rng=None, tries=4):
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={"Range": f"bytes={rng}"} if rng else {})
            return urllib.request.urlopen(req, timeout=120).read()
        except Exception as e:
            if i == tries - 1: raise
            print("retry", url[-40:], e, file=sys.stderr)

class RangeFile(io.RawIOBase):
    """Fichier distant lisible par morceaux (seek/read), avec cache de la fin du fichier."""
    def __init__(self, url, size):
        self.url, self.size, self.pos = url, size, 0
        self.tail_off = max(0, size - 2_000_000); self.tail = get(url, f"{self.tail_off}-{size-1}")
    def seekable(self): return True
    def readable(self): return True
    def tell(self): return self.pos
    def seek(self, off, whence=0):
        self.pos = off if whence == 0 else self.pos + off if whence == 1 else self.size + off
        return self.pos
    def read(self, n=-1):
        if n < 0: n = self.size - self.pos
        a, b = self.pos, min(self.size, self.pos + n)
        if a >= self.tail_off: data = self.tail[a - self.tail_off:b - self.tail_off]
        else: data = get(self.url, f"{a}-{b-1}")
        self.pos = b; return data
    def readinto(self, buf):
        d = self.read(len(buf)); buf[:len(d)] = d; return len(d)

def list_files(prefix):
    out, token = [], None
    while True:
        u = f"{HOST}/?list-type=2&prefix={prefix}" + (f"&continuation-token={urllib.parse.quote(token)}" if token else "")
        x = get(u).decode()
        out += [(k, int(s)) for k, s in re.findall(r"<Key>([^<]+)</Key>.*?<Size>(\d+)</Size>", x)]
        m = re.search(r"<NextContinuationToken>([^<]+)</NextContinuationToken>", x)
        if not m: return out
        token = m.group(1)

def scan(key, size):
    f = RangeFile(f"{HOST}/{key}", size)
    pf = pq.ParquetFile(f)
    md = pf.metadata
    names = [md.schema.column(j).path for j in range(md.num_columns)]
    ix = {k: names.index(f"bbox.{k}") for k in ("xmin", "xmax", "ymin", "ymax")}
    keep = []
    for i in range(md.num_row_groups):
        st = {k: md.row_group(i).column(j).statistics for k, j in ix.items()}
        if st["xmin"].min > E or st["xmax"].max < W or st["ymin"].min > N or st["ymax"].max < S: continue
        keep.append(i)
    if not keep: return None
    t = pf.read_row_groups(keep)
    bb = t.column("bbox")
    m = pc.and_(pc.and_(pc.less_equal(pc.struct_field(bb, "xmin"), E), pc.greater_equal(pc.struct_field(bb, "xmax"), W)),
                pc.and_(pc.less_equal(pc.struct_field(bb, "ymin"), N), pc.greater_equal(pc.struct_field(bb, "ymax"), S)))
    t = t.filter(m)
    print(f"  {key.split('/')[-1][:20]}… groupes {len(keep)}/{md.num_row_groups} → {t.num_rows} lignes", file=sys.stderr)
    return t if t.num_rows else None

for tt in sys.argv[1:]:
    files = [(k, s) for k, s in list_files(f"{REL}/theme={tt}/") if k.endswith(".parquet") or "part-" in k]
    print(tt, len(files), "fichiers", file=sys.stderr)
    tables = []
    with cf.ThreadPoolExecutor(12) as ex:
        for t in ex.map(lambda a: scan(*a), files):
            if t is not None: tables.append(t)
    out = pa.concat_tables(tables, promote_options="permissive") if tables else None
    name = tt.split("=")[-1]
    if out is not None:
        pq.write_table(out, f"data/raw/overture_{name}.parquet")
        print(f"→ data/raw/overture_{name}.parquet : {out.num_rows} lignes", file=sys.stderr)
    else:
        print(f"→ {name} : rien dans la zone", file=sys.stderr)
