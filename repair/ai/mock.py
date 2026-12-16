from fastapi import FastAPI
app=FastAPI()
@app.post('/v1/chat/completions')
def completions(body:dict):
    return {'choices':[{'message':{'role':'assistant','content':'fixture'}}]}
