# TODO: Implementar Typing Indicator no Chat (WebSocket)

## Objetivo
Permitir que, ao digitar uma mensagem, o outro usuário (ex: Zola) veja em tempo real que você está digitando, igual WhatsApp/Telegram.

## Como implementar

1. **No backend (chat.gateway.ts):**
   - Adicionar um novo evento WebSocket chamado `typing`.
   - Quando um usuário digitar, o frontend envia `{ roomId, userId, isTyping: true/false }`.
   - O backend recebe esse evento e faz um broadcast para todos do room (menos quem enviou) com `{ userId, isTyping }`.

2. **Exemplo de código para o backend:**

```ts
@SubscribeMessage('typing')
handleTyping(client: Socket, data: { roomId: string; userId: string; isTyping: boolean }) {
  // Envia para todos do room, exceto quem enviou
  client.to(data.roomId).emit('typing', {
    userId: data.userId,
    isTyping: data.isTyping,
  });
}
```

3. **No frontend:**
   - Ao digitar, emitir o evento `typing` para o backend.
   - Ao receber o evento `typing`, mostrar o indicador "usuário está digitando..." na conversa.

## Observações
- O evento deve ser emitido sempre que o usuário começa ou para de digitar.
- O backend não precisa guardar estado, só repassar o evento.

---

> Implementação sugerida por Copilot para Zola adicionar no backend.
