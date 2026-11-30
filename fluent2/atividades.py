"""Remoção estrita de blocos de entrega; falha em estrutura não reconhecida."""
import html,re
from html.parser import HTMLParser
WARNING='''<div class="ava-message" role="note" aria-label="Informação sobre a atividade"><strong>Atividade disponível apenas para consulta</strong><p>Não é possível enviar atividades pelo AVA Offline. Nesta página, você pode consultar as instruções, os prazos e os materiais disponibilizados pelo professor.</p><p>Para realizar o envio da atividade, acesse normalmente o AVA oficial utilizando a rede do campus.</p></div>'''
VOID={'area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'}
class Spans(HTMLParser):
 def __init__(self,s):
  super().__init__(convert_charrefs=False);self.s=s;self.lines=[0]+[m.end() for m in re.finditer('\n',s)];self.stack=[];self.ranges=[];self.markers=[]
 def pos(self):
  l,c=self.getpos();return self.lines[l-1]+c
 def handle_starttag(self,t,attrs):
  cl=set(dict(attrs).get('class','').split());p=self.pos()
  if t=='div' and cl & {'submissionstatustable','feedback','submissionaction'}:self.markers.append((p,cl))
  if t not in VOID:self.stack.append((t,p,cl))
 def handle_startendtag(self,t,a):pass
 def handle_endtag(self,t):
  for i in range(len(self.stack)-1,-1,-1):
   if self.stack[i][0]==t:
    tag,start,cl=self.stack[i];end=self.s.find('>',self.pos())+1
    if end and cl & {'submissionstatustable','feedback','submissionaction'}:self.ranges.append((start,end,cl))
    del self.stack[i:];return

def adequar(s):
 if WARNING in s:
  if re.search(r'submissionstatustable|assignsubmission_|assignfeedback_|adicionar envio|editar envio|remover envio|editsubmission|removesubmission',s,re.I):raise ValueError('Marcadores de submissão remanescentes')
  return s,0
 x=Spans(s);x.feed(s);spans=sorted(x.ranges)
 if sum('submissionstatustable' in cl for _,_,cl in spans)!=1 or len(spans)!=len(x.markers):raise ValueError('Estrutura de entrega incompatível')
 if any(spans[i][1]>spans[i+1][0] for i in range(len(spans)-1)):raise ValueError('Blocos de entrega sobrepostos')
 kept=[]
 for start,end,cl in spans:
  if 'submissionstatustable' in cl:
   for row in re.findall(r'<tr\b[^>]*>.*?</tr\s*>',s[start:end],re.I|re.S):
    m=re.search(r'<th\b[^>]*>(.*?)</th\s*>',row,re.I|re.S);label=html.unescape(re.sub('<[^>]+>',' ',m.group(1))).strip().lower() if m else ''
    if label in ('data de entrega','data de vencimento','vencimento','prazo de entrega','data limite'):kept.append(row)
 for a,b,_ in reversed(spans):s=s[:a]+s[b:]
 count=len(spans)
 for f in reversed(list(re.finditer(r'<form\b[^>]*>.*?</form\s*>',s,re.I|re.S))):
  if re.search(r'editsubmission|removesubmission|adicionar envio|editar envio|remover envio|type=["\']file',f.group(),re.I):s=s[:f.start()]+s[f.end():];count+=1
 intro=re.search(r'<div\b[^>]*\bid=["\']intro["\'][^>]*>',s,re.I)
 if not intro:raise ValueError('Descrição da atividade ausente')
 extra='<table class="generaltable"><tbody>'+''.join(kept)+'</tbody></table>' if kept else ''
 s=s[:intro.start()]+WARNING+extra+s[intro.start():]
 if re.search(r'submissionstatustable|assignsubmission_|assignfeedback_|adicionar envio|editar envio|remover envio|editsubmission|removesubmission',s,re.I):raise ValueError('Registros de entrega remanescentes')
 return s,count
