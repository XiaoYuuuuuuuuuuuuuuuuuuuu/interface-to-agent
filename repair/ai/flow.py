import re
from typing import TypedDict
from pydantic import BaseModel, ConfigDict, Field
from langchain_core.runnables import RunnableLambda
from langchain_core.tools import tool
from langgraph.graph import StateGraph, START, END

class Context(BaseModel):
    model_config=ConfigDict(extra='forbid')
    q:str
    device:str|None=None
    ticketId:int|None=None

@tool
def getTicketStatus(ticketId:int):
    """请求 Java 按会话查询一条工单。"""
    return dict(tool='getTicketStatus',ticketId=ticketId)

class State(TypedDict,total=False):
    x:Context
    route:str
    result:dict
    info:dict

def choose(s):
    x=s['x']
    nums=re.findall(r'(?:工单|#)\s*#?(\d+)',x.q)
    devices=re.findall(r'E\d{2}',x.q)
    if len(nums)>1 or len(devices)>1 or '别人' in x.q: return 'clarify'
    if nums and 0<int(nums[0])<2**63: return 'status'
    if '工单' in x.q or '修好' in x.q:
        return 'status' if not nums and x.ticketId and not re.search(r'\d',x.q) else 'clarify'
    return 'manual' if devices or (x.device and '它' in x.q) else 'clarify'

router=RunnableLambda(choose)
def status(s):
    x=s['x']
    nums=re.findall(r'(?:工单|#)\s*#?(\d+)',x.q)
    return {'result':getTicketStatus.invoke({'ticketId':int(nums[0]) if nums else x.ticketId})}
def manual(s):
    x=s['x']
    return {'result':dict(tool='manual',device=next(iter(re.findall(r'E\d{2}',x.q)),x.device))}
def respond(s):
    from app import answer, Query
    info=s['info']
    return {'result':dict(answer=info['state'],mode='fixture') if 'state' in info else answer(Query(**info))}
g=StateGraph(State)
g.add_node('intent',lambda s:{'route':router.invoke(s)})
g.add_node('manual',manual)
g.add_node('status',status)
g.add_node('clarify',lambda s:{'result':{'tool':'clarify'}})
g.add_node('respond',respond)
g.add_conditional_edges(START,lambda s:'respond' if 'info' in s else 'intent',['respond','intent'])
g.add_conditional_edges('intent',lambda s:s['route'],['manual','status','clarify'])
for n in ('respond','manual','status','clarify'): g.add_edge(n,END)
graph=g.compile()

def plan(x:Context):
    return graph.invoke({'x':x},{'recursion_limit':4})['result']
def finish(info:dict):
    return graph.invoke({'info':info},{'recursion_limit':4})['result']
