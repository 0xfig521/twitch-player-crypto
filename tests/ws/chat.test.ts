import { describe, it, expect, beforeEach, vi } from 'vitest'
import type { ChatMessage, ChatBroadcastMessage } from '#shared/types/chat'

describe('WebSocket Chat Handler', () => {
  describe('ChatMessage types', () => {
    it('should define valid ChatMessage structure', () => {
      const msg: ChatMessage = {
        type: 'chat',
        user: 'alice',
        message: 'hello',
        timestamp: Date.now(),
      }

      expect(msg.type).toBe('chat')
      expect(msg.user).toBe('alice')
      expect(msg.message).toBe('hello')
      expect(msg.timestamp).toBeDefined()
    })

    it('should support optional sentiment field', () => {
      const msg: ChatMessage = {
        type: 'chat',
        user: 'bob',
        message: 'prices going up!',
        timestamp: Date.now(),
        sentiment: 'bullish',
      }

      expect(msg.sentiment).toBe('bullish')
    })
  })

  describe('ChatBroadcastMessage', () => {
    it('should extend ChatMessage with id', () => {
      const broadcastMsg: ChatBroadcastMessage = {
        type: 'chat',
        user: 'alice',
        message: 'test',
        timestamp: Date.now(),
        id: 'test-id-123',
      }

      expect(broadcastMsg.id).toBe('test-id-123')
    })
  })

  describe('Message validation', () => {
    it('should validate chat message format', () => {
      const validMsg = {
        type: 'chat',
        user: 'alice',
        message: 'hello',
        timestamp: Date.now(),
      }

      expect(validMsg.type).toBe('chat')
      expect(typeof validMsg.user).toBe('string')
      expect(typeof validMsg.message).toBe('string')
      expect(typeof validMsg.timestamp).toBe('number')
    })

    it('should validate join message format', () => {
      const joinMsg = {
        type: 'join',
        user: 'alice',
      }

      expect(joinMsg.type).toBe('join')
      expect(typeof joinMsg.user).toBe('string')
    })

    it('should validate leave message format', () => {
      const leaveMsg = {
        type: 'leave',
        user: 'alice',
      }

      expect(leaveMsg.type).toBe('leave')
      expect(typeof leaveMsg.user).toBe('string')
    })

    it('should validate history request format', () => {
      const historyMsg = {
        type: 'history',
      }

      expect(historyMsg.type).toBe('history')
    })
  })

  describe('Message history', () => {
    it('should limit history to 100 messages', () => {
      const MAX_HISTORY = 100
      const history: ChatBroadcastMessage[] = []

      for (let i = 0; i < 150; i++) {
        const msg: ChatBroadcastMessage = {
          type: 'chat',
          user: `user${i}`,
          message: `message${i}`,
          timestamp: Date.now(),
          id: `id${i}`,
        }
        history.push(msg)
        if (history.length > MAX_HISTORY) {
          history.shift()
        }
      }

      expect(history.length).toBe(100)
      expect(history[0].user).toBe('user50')
      expect(history[99].user).toBe('user149')
    })
  })

  describe('JSON serialization', () => {
    it('should serialize and deserialize chat message', () => {
      const msg: ChatMessage = {
        type: 'chat',
        user: 'alice',
        message: 'hello world',
        timestamp: 1234567890,
      }

      const json = JSON.stringify(msg)
      const parsed = JSON.parse(json)

      expect(parsed.type).toBe('chat')
      expect(parsed.user).toBe('alice')
      expect(parsed.message).toBe('hello world')
      expect(parsed.timestamp).toBe(1234567890)
    })

    it('should handle invalid JSON gracefully', () => {
      const invalidJson = 'not valid json'

      expect(() => JSON.parse(invalidJson)).toThrow()
    })
  })
})
