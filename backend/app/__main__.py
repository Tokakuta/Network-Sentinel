import uvicorn

if __name__ == '__main__':
    # Loopback only. No public bind, no discovery and no external traffic.
    uvicorn.run('app.main:create_app', factory=True, host='127.0.0.1', port=8000)
