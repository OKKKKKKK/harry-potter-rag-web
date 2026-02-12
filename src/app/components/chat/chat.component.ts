import { Component, effect, inject, signal } from '@angular/core';
import { RagService } from '../../services/rag.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  text: string;
  source?: 'RAG' | 'LLM';
  usedContext?: boolean;
  movies?: string[];
}

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './chat.component.html',
  styleUrl: './chat.component.scss',
})
export class ChatComponent {
  ragService = inject(RagService);

  messages = signal<Message[]>([
    {
      id: 's1',
      role: 'system',
      text: 'Welcome to Hogwarts Chat — ask anything about the seven books or movies!',
    },
  ]);

  input = signal('');
  loading = signal(false);

  send() {
  const text = this.input().trim();
  if (!text) return;

  const userMsg: Message = {
    id: crypto.randomUUID(),
    role: 'user',
    text,
  };

  this.messages.update(prev => [...prev, userMsg]);
  this.input.set('');
  this.loading.set(true);

  this.ragService.getRagAnswer(text).subscribe({
    next: (response) => {
      const assistant: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        text: response.ragAnswer ?? response.llmAnswer ?? '',
        source: response.source,
        usedContext: response.usedContext,
        movies: response.movies,
      };

      this.messages.update(prev => [...prev, assistant]);
      this.loading.set(false);
    },
    error: (err) => {
      this.messages.update(prev => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          text: 'Error occurred.',
        }
      ]);
      this.loading.set(false);
    }
  });
}

  onKey(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.send();
    }
  }

  updateInput(value: string) {
    this.input.set(value);
  }
}
