export class UserError extends Error {
  public userMessage: string;
  constructor(message: string, userMessage: string) {
    super(message);
    this.userMessage = userMessage;
    this.name = 'UserError';
  }
}

export class NetworkError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NetworkError';
  }
}

export class CriticalError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CriticalError';
  }
}
