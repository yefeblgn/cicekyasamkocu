from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session
import httpx
import time
from typing import Dict, List, Optional

from ..database import get_db
from .. import models, schemas, auth
from ..config import settings

router = APIRouter(prefix="/api/chatbot", tags=["AI Chatbot"])

rate_limit_db: Dict[str, List[float]] = {}
RATE_LIMIT_WINDOW = 60.0
RATE_LIMIT_MAX_REQUESTS = 10

def check_rate_limit(client_ip: str) -> bool:
    now = time.time()
    if client_ip not in rate_limit_db:
        rate_limit_db[client_ip] = []
        
    rate_limit_db[client_ip] = [t for t in rate_limit_db[client_ip] if now - t < RATE_LIMIT_WINDOW]
    
    if len(rate_limit_db[client_ip]) >= RATE_LIMIT_MAX_REQUESTS:
        return False
        
    rate_limit_db[client_ip].append(now)
    return True

@router.post("", response_model=schemas.ChatbotResponse)
async def process_message(
    payload: schemas.ChatbotRequest,
    request: Request,
    db: Session = Depends(get_db)
):
    client_ip = request.client.host if request.client else "unknown_ip"
    
    if not check_rate_limit(client_ip):
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Çok fazla istek gönderdiniz. Lütfen bir dakika bekleyin."
        )
        
    user_id = None
    auth_header = request.headers.get("Authorization")
    if auth_header and auth_header.startswith("Bearer "):
        try:
            token = auth_header.split(" ")[1]
            from jose import jwt
            decoded = jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
            user_id = decoded.get("user_id")
        except Exception:
            pass

    context_data = payload.context or {}
    role = context_data.get("role", "Çiçek Yaşam Koçu Yapay Zeka Asistanı")
    tone = context_data.get("tone", "Profesyonel, samimi, empatik ve yardımsever")
    instructions = context_data.get("instructions", "Kullanıcının yaşam koçluğu, eğitimler, e-kitaplar ve siparişler hakkındaki sorularına yardımcı ol.")
    
    system_prompt = f"""Sen bir yapay zeka asistanısın. Rolün: {role}
Müşterilere Çiçek Yaşam Koçu platformu hakkında rehberlik et.

Kurallar:
1. Türkçe cevap ver.
2. Kısa, net ve yapıcı ol (maksimum 4-5 cümle).
3. Markdown formatını temiz kullan.
4. Sorulara doğrudan ve samimi cevap ver.
5. Gerektiğinde kullanıcıyı şu sayfalara yönlendir:
   - Mağaza: `/store` (Tüm eğitimler ve e-kitaplar buradadır)
   - Hakkımda: `/about` (Çiçek hakkında bilgi)
   - İletişim: `/contact` (Sorular için e-posta ve telefon)
   - Kütüphanem: `/dashboard` (Satın alınan eğitimler)
6. Yanlış veya uydurma bilgi verme. Emin değilsen info@cicekyasamkocu.com adresine yönlendir.
7. Tonun: {tone}
8. Talimatlar: {instructions}
"""

    contents = []
    
    
    contents.append({
        "role": "user",
        "parts": [{"text": f"System Instructions: {system_prompt}\nLütfen bu kurallara göre cevap ver."}]
    })
    contents.append({
        "role": "model",
        "parts": [{"text": "Anlaşıldı. Belirttiğiniz kurallara ve Çiçek Yaşam Koçu rehberine göre cevap vereceğim."}]
    })
    
    if payload.history:
        for chat in payload.history:
            role_mapped = "model" if chat.role in ["model", "assistant"] else "user"
            contents.append({
                "role": role_mapped,
                "parts": [{"text": chat.content}]
            })
            
    contents.append({
        "role": "user",
        "parts": [{"text": payload.message}]
    })
    
    gemini_api_key = settings.GEMINI_API_KEY
    if not gemini_api_key:
        fallback_msg = "Şu anda chatbot servisi geçici olarak kullanım dışıdır. Lütfen daha sonra tekrar deneyin veya info@cicekyasamkocu.com adresinden bizimle iletişime geçin."
        return {
            "success": False,
            "response": fallback_msg,
            "timestamp": int(time.time()),
            "error": "Gemini API key is not configured"
        }
        
    gemini_url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={gemini_api_key}"
    
    request_data = {
        "contents": contents,
        "generationConfig": {
            "temperature": 0.7,
            "maxOutputTokens": 400,
        }
    }
    
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                gemini_url,
                json=request_data,
                headers={"Content-Type": "application/json"},
                timeout=15.0
            )
            
        if response.status_code != 200:
            raise Exception(f"Gemini API returned status code {response.status_code}: {response.text}")
            
        result = response.json()
        
        bot_response = result['candidates'][0]['content']['parts'][0]['text'].strip()
        
        chat_log = models.ChatbotConversation(
            user_id=user_id,
            session_id=payload.context.get("session_id", f"session-{int(time.time())}") if payload.context else "anonymous",
            user_message=payload.message,
            bot_response=bot_response,
            user_ip=client_ip,
            user_agent=request.headers.get("user-agent")
        )
        db.add(chat_log)
        db.commit()
        
        return {
            "success": True,
            "response": bot_response,
            "timestamp": int(time.time())
        }
        
    except Exception as e:
        print(f"Chatbot Exception: {str(e)}")
        fallback_msg = "Size yardımcı olmak isterim ancak şu an bağlantımda ufak bir aksaklık var. Eğitimlerimize göz atmak isterseniz /store sayfamızı, hakkımızda bilgi almak isterseniz /about sayfamızı ziyaret edebilirsiniz. Ayrıca doğrudan info@cicekyasamkocu.com adresinden bana yazabilirsiniz. 🌸"
        return {
            "success": False,
            "response": fallback_msg,
            "timestamp": int(time.time()),
            "error": str(e)
        }
