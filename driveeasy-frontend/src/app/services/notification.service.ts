import { Injectable } from '@angular/core';

export interface ToastMessage {
  type: 'success' | 'danger' | 'warning' | 'info';
  title: string;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  messages: ToastMessage[] = [];

  show(type: 'success' | 'danger' | 'warning' | 'info', title: string, message: string): void {
    const toast: ToastMessage = { type, title, message };
    this.messages.push(toast);
    setTimeout(() => {
      this.remove(toast);
    }, 4500);
  }

  success(title: string, message: string): void {
    this.show('success', title, message);
  }

  error(title: string, message: string): void {
    this.show('danger', title, message);
  }

  warning(title: string, message: string): void {
    this.show('warning', title, message);
  }

  info(title: string, message: string): void {
    this.show('info', title, message);
  }

  remove(toast: ToastMessage): void {
    this.messages = this.messages.filter(m => m !== toast);
  }
}
