#!/usr/bin/env python3
"""CLI de asistente conversacional estilo 'ChatGPT Pro'."""

from __future__ import annotations

import argparse
import os
import sys
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path
from typing import List

from openai import OpenAI


@dataclass
class ChatConfig:
    model: str
    system_prompt: str
    temperature: float
    max_history: int
    save_dir: Path


class ProChatAssistant:
    def __init__(self, client: OpenAI, config: ChatConfig) -> None:
        self.client = client
        self.config = config
        self.history: List[dict[str, str]] = [{"role": "system", "content": config.system_prompt}]

    def _trim_history(self) -> None:
        base = self.history[:1]
        tail = self.history[1:]
        max_messages = self.config.max_history * 2
        if len(tail) > max_messages:
            tail = tail[-max_messages:]
        self.history = base + tail

    def ask(self, user_message: str) -> str:
        self.history.append({"role": "user", "content": user_message})
        self._trim_history()

        response = self.client.chat.completions.create(
            model=self.config.model,
            messages=self.history,
            temperature=self.config.temperature,
        )
        answer = response.choices[0].message.content or ""
        self.history.append({"role": "assistant", "content": answer})
        return answer

    def save_session(self) -> Path:
        self.config.save_dir.mkdir(parents=True, exist_ok=True)
        filename = datetime.now().strftime("chat_%Y%m%d_%H%M%S.md")
        destination = self.config.save_dir / filename

        lines = ["# Sesión de chat\n"]
        for message in self.history:
            role = message["role"].upper()
            content = message["content"].strip()
            lines.append(f"## {role}\n{content}\n")

        destination.write_text("\n".join(lines), encoding="utf-8")
        return destination


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Asistente de IA estilo ChatGPT Pro (CLI) usando API compatible con OpenAI."
    )
    parser.add_argument("--model", default=os.getenv("MODEL", "gpt-4o-mini"), help="Modelo a usar")
    parser.add_argument(
        "--base-url",
        default=os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1"),
        help="Endpoint base compatible con OpenAI",
    )
    parser.add_argument(
        "--api-key",
        default=os.getenv("OPENAI_API_KEY"),
        help="Clave API (si no se envía, usa OPENAI_API_KEY)",
    )
    parser.add_argument("--temperature", type=float, default=0.7, help="Creatividad (0.0 - 2.0)")
    parser.add_argument("--max-history", type=int, default=8, help="Cantidad de turnos a recordar")
    parser.add_argument(
        "--system-prompt",
        default=(
            "Eres un asistente experto, claro y preciso. "
            "Responde en español a menos que se pida otro idioma."
        ),
        help="Prompt de sistema inicial",
    )
    parser.add_argument(
        "--save-dir",
        default="sessions",
        help="Carpeta para guardar sesiones con el comando /save",
    )
    return parser.parse_args()


def run() -> int:
    args = parse_args()

    if not args.api_key:
        print(
            "Error: define OPENAI_API_KEY o usa --api-key para iniciar el chat.",
            file=sys.stderr,
        )
        return 1

    client = OpenAI(api_key=args.api_key, base_url=args.base_url)
    config = ChatConfig(
        model=args.model,
        system_prompt=args.system_prompt,
        temperature=args.temperature,
        max_history=max(args.max_history, 1),
        save_dir=Path(args.save_dir),
    )

    bot = ProChatAssistant(client=client, config=config)

    print("🤖 Chat Pro iniciado.")
    print("Comandos: /exit, /save, /reset")

    while True:
        try:
            user_input = input("\nTú: ").strip()
        except (EOFError, KeyboardInterrupt):
            print("\nSaliendo...")
            return 0

        if not user_input:
            continue

        if user_input == "/exit":
            print("Hasta luego 👋")
            return 0

        if user_input == "/save":
            path = bot.save_session()
            print(f"Sesión guardada en: {path}")
            continue

        if user_input == "/reset":
            bot = ProChatAssistant(client=client, config=config)
            print("Contexto reiniciado.")
            continue

        try:
            answer = bot.ask(user_input)
        except Exception as exc:  # noqa: BLE001
            print(f"Error al consultar el modelo: {exc}", file=sys.stderr)
            continue

        print(f"\nIA: {answer}")


if __name__ == "__main__":
    raise SystemExit(run())
