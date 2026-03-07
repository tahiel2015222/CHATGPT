# IA tipo ChatGPT Pro (CLI)

Este repositorio incluye una implementación simple de una IA conversacional estilo **ChatGPT Pro** ejecutada por terminal.

## Características

- Chat conversacional con contexto (memoria de los últimos turnos).
- Prompt de sistema configurable.
- Selección de modelo y endpoint compatible con OpenAI.
- Comandos rápidos:
  - `/save` guarda la conversación en Markdown.
  - `/reset` reinicia el contexto.
  - `/exit` cierra el chat.

## Requisitos

- Python 3.10+
- Una API key para un proveedor compatible con OpenAI.

## Instalación

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## Uso

```bash
export OPENAI_API_KEY="tu_api_key"
python ai_chat_pro.py
```

Parámetros útiles:

```bash
python ai_chat_pro.py \
  --model gpt-4o \
  --temperature 0.6 \
  --max-history 10 \
  --system-prompt "Eres un experto en producto y programación"
```

También puedes usar proveedores alternativos con API compatible:

```bash
python ai_chat_pro.py \
  --base-url "https://tu-endpoint/v1" \
  --api-key "tu_clave"
```

## Notas

- Esta implementación es una base funcional para un asistente “tipo ChatGPT Pro”.
- Si quieres, el siguiente paso natural es agregar interfaz web (FastAPI + frontend) y streaming de respuestas.
