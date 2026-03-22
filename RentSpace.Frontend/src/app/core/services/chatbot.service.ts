import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ChatMessage {
  text: string;
  isBot: boolean;
  time: Date;
}

export interface ChatRequest {
  message: string;
}

export interface ChatResponse {
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class ChatbotService {
  // Python FastAPI chatbot backend
  private chatbotUrl = 'http://localhost:8000/chat';

  constructor(private http: HttpClient) { }

  sendMessage(message: string): Observable<ChatResponse> {
    const request: ChatRequest = { message };
    return this.http.post<ChatResponse>(this.chatbotUrl, request);
  }
}
