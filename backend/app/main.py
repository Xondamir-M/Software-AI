from fastapi import FastAPI

app = FastAPI(title="Fergana Market AI")


@app.get("/")
async def root():
    return {"app": "Fergana Market AI", "status": "running"}
