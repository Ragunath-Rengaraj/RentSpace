import { Component, ElementRef, ViewChild, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatbotService, ChatMessage } from '../../../core/services/chatbot.service';

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="chatbot-container" [class.open]="isOpen">
      <!-- Chat Toggle Button -->
      <button class="chat-toggle-btn" (click)="toggleChat()" *ngIf="!isOpen">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
        </svg>
      </button>

      <!-- Chat Window -->
      <div class="chat-window premium-card" *ngIf="isOpen">
        <div class="chat-header primary-gradient">
          <div class="header-info">
            <span class="bot-avatar">RS</span>
            <div>
              <h3>RentSpace Assistant</h3>
              <p>Online & Ready to Help</p>
            </div>
          </div>
          <button class="close-btn" (click)="toggleChat()">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <div class="chat-messages" #scrollMe>
          <div class="message" *ngFor="let msg of messages" [class.bot]="msg.isBot" [class.user]="!msg.isBot">
            <div class="message-bubble" [innerHTML]="formatMessage(msg.text)"></div>
            <div class="message-time">{{ msg.time | date:'shortTime' }}</div>
          </div>
          <div class="message bot typing" *ngIf="isLoading">
            <div class="message-bubble">
              <span class="dot"></span><span class="dot"></span><span class="dot"></span>
            </div>
          </div>
        </div>

        <div class="chat-input-area">
          <input 
            type="text" 
            [(ngModel)]="newMessage" 
            (keyup.enter)="sendMessage()" 
            placeholder="Type your message..." 
            [disabled]="isLoading"
          />
          <button class="send-btn" (click)="sendMessage()" [disabled]="!newMessage.trim() || isLoading">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="22" y1="2" x2="11" y2="13"></line>
              <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
            </svg>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .chatbot-container {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 1000;
    }
    
    .chat-toggle-btn {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: var(--primary-color);
      color: white;
      border: none;
      box-shadow: 0 4px 12px rgba(44, 110, 73, 0.4);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.3s ease, box-shadow 0.3s ease;
      animation: fadeIn 0.5s ease forwards;
    }
    
    .chat-toggle-btn:hover {
      transform: scale(1.05);
      box-shadow: 0 6px 16px rgba(44, 110, 73, 0.6);
    }
    
    .chat-window {
      width: 350px;
      height: 500px;
      max-height: calc(100vh - 48px);
      display: flex;
      flex-direction: column;
      transform-origin: bottom right;
      animation: scaleUp 0.3s ease forwards;
      background: var(--card-bg);
      border-radius: 12px;
      box-shadow: var(--card-shadow);
      overflow: hidden;
    }
    
    @keyframes scaleUp {
      from { opacity: 0; transform: scale(0.8) translateY(20px); }
      to { opacity: 1; transform: scale(1) translateY(0); }
    }
    
    .chat-header {
      padding: 16px;
      color: white;
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: var(--primary-color);
    }
    
    .header-info {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    
    .bot-avatar {
      width: 40px;
      height: 40px;
      background: rgba(255, 255, 255, 0.2);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: bold;
      font-size: 16px;
    }
    
    .header-info h3 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
    }
    
    .header-info p {
      margin: 0;
      font-size: 12px;
      opacity: 0.8;
    }
    
    .close-btn {
      background: transparent;
      border: none;
      color: white;
      cursor: pointer;
      padding: 4px;
      display: flex;
      opacity: 0.8;
      transition: opacity 0.2s;
    }
    
    .close-btn:hover {
      opacity: 1;
    }
    
    .chat-messages {
      flex: 1;
      padding: 16px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 12px;
      background: var(--bg-color);
    }
    
    .message {
      display: flex;
      flex-direction: column;
      max-width: 80%;
    }
    
    .message.user {
      align-self: flex-end;
    }
    
    .message.bot {
      align-self: flex-start;
    }
    
    .message-bubble {
      padding: 12px 16px;
      border-radius: 16px;
      font-size: 14px;
      line-height: 1.5;
      word-break: break-word;
    }
    
    .message.user .message-bubble {
      background: var(--primary-color);
      color: white;
      border-bottom-right-radius: 4px;
    }
    
    .message.bot .message-bubble {
      background: var(--card-bg);
      border: 1px solid var(--border-color);
      color: var(--text-color);
      border-bottom-left-radius: 4px;
    }
    
    .message-time {
      font-size: 10px;
      color: var(--text-muted);
      margin-top: 4px;
      padding: 0 4px;
    }
    
    .message.user .message-time {
      text-align: right;
    }
    
    .chat-input-area {
      padding: 16px;
      background: var(--card-bg);
      border-top: 1px solid var(--border-color);
      display: flex;
      gap: 8px;
    }
    
    .chat-input-area input {
      flex: 1;
      padding: 12px 16px;
      border: 1px solid var(--border-color);
      border-radius: 20px;
      background: var(--input-bg);
      color: var(--text-color);
      outline: none;
      transition: border-color 0.2s;
    }
    
    .chat-input-area input:focus {
      border-color: var(--primary-color);
    }
    
    .send-btn {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: var(--primary-color);
      color: white;
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.2s;
    }
    
    .send-btn:disabled {
      background: var(--text-muted);
      cursor: not-allowed;
      opacity: 0.5;
    }
    
    .send-btn:not(:disabled):hover {
      background: #1e4d33;
    }
    
    /* Typing Indicator */
    .typing .message-bubble {
      display: flex;
      gap: 4px;
      padding: 16px;
      align-items: center;
    }
    
    .dot {
      width: 6px;
      height: 6px;
      background-color: var(--text-muted);
      border-radius: 50%;
      animation: bounce 1.4s infinite ease-in-out;
    }
    
    .dot:nth-child(1) { animation-delay: -0.32s; }
    .dot:nth-child(2) { animation-delay: -0.16s; }
    
    @keyframes bounce {
      0%, 80%, 100% { transform: scale(0); }
      40% { transform: scale(1); }
    }
    
    @media (max-width: 480px) {
      .chat-window {
        width: 100vw;
        height: 100vh;
        max-height: 100vh;
        position: fixed;
        bottom: 0;
        right: 0;
        border-radius: 0;
      }
    }
  `]
})
export class ChatbotComponent implements AfterViewChecked {
  @ViewChild('scrollMe') private myScrollContainer!: ElementRef;
  
  isOpen = false;
  newMessage = '';
  isLoading = false;
  messages: ChatMessage[] = [
    { text: 'Hello! I am the RentSpace Assistant. How can I help you today?', isBot: true, time: new Date() }
  ];

  constructor(private chatbotService: ChatbotService) {}

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  toggleChat() {
    this.isOpen = !this.isOpen;
    if (this.isOpen) {
      setTimeout(() => this.scrollToBottom(), 100);
    }
  }

  scrollToBottom(): void {
    try {
      if (this.myScrollContainer) {
        this.myScrollContainer.nativeElement.scrollTop = this.myScrollContainer.nativeElement.scrollHeight;
      }
    } catch(err) { }
  }

  sendMessage() {
    const text = this.newMessage.trim();
    if (!text || this.isLoading) return;

    this.messages.push({ text: text, isBot: false, time: new Date() });
    this.newMessage = '';
    this.isLoading = true;
    this.scrollToBottom();

    this.chatbotService.sendMessage(text).subscribe({
      next: (response) => {
        this.messages.push({ text: response.message, isBot: true, time: new Date() });
        this.isLoading = false;
        this.scrollToBottom();
      },
      error: (err) => {
        console.error('Chat error', err);
        this.messages.push({ 
          text: 'Sorry, I am having trouble connecting to the server. Please try again later.', 
          isBot: true, 
          time: new Date() 
        });
        this.isLoading = false;
        this.scrollToBottom();
      }
    });
  }
  
  formatMessage(text: string): string {
    if (!text) return '';
    let formatted = text.replace(/</g, "&lt;").replace(/>/g, "&gt;");
    formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    formatted = formatted.replace(/\n/g, '<br/>');
    formatted = formatted.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" style="color: var(--accent-color); text-decoration: underline;">$1</a>');
    return formatted;
  }
}
