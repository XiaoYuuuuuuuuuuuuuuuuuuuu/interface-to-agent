import concurrent.futures as f, urllib.request as u
def check(line):
    parts=line.split('|')[0].split()
    try:
        with u.urlopen('https://leetcode.cn/problems/'+parts[-1]+'/',timeout=15) as r:
            s=r.read().decode()
            print(parts[0],r.status,' '.join(parts[1:-1]) in s,flush=True)
    except Exception as e: print(parts[0],str(e),flush=True)
with f.ThreadPoolExecutor(4) as pool:
    list(pool.map(check,open('course/algorithm.txt',encoding='utf8')))
