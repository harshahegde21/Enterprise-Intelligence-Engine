export interface AIOptions {
  temperature?: number;
  timeoutMs?: number;
}

export interface AIProvider {
  generate(prompt: string, options?: AIOptions): Promise<string>;
}
