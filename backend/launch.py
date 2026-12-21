import threading
import time
import urllib.request
import webbrowser

import uvicorn

def open_browser():
    for _ in range(20):
        time.sleep(.5)
        try:
            with urllib.request.urlopen('http://127.0.0.1:8789/api/health',timeout=2):
                webbrowser.open('http://127.0.0.1:8789/')
                return
        except OSError:
            continue

if __name__=='__main__':
    threading.Thread(target=open_browser,daemon=True).start()
    uvicorn.run('backend.main:app',host='127.0.0.1',port=8789)
