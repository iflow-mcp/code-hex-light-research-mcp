export interface SearchResult {
  title: string;
  url: string;
  snippet: string;
  index: number;
}

export interface SearchResultsPage {
  results: SearchResult[];
  currentPage: number;
  totalPages: number;
  totalResults: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  query: string;
  nextPageParams?: Record<string, string>;
  previousPageParams?: Record<string, string>;
}

export interface SearchStatistics {
  totalResults: number;
  currentPage: number;
  totalPages: number;
  resultsPerPage: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface Searcher {
  /**
   * Search for results with pagination support
   * @param query The search query
   * @param page The page number (1-based)
   * @returns Promise resolving to search results page
   */
  search(query: string, page?: number): Promise<SearchResultsPage>;
  
  /**
   * Get the next page of results
   * @param currentPage Current search results page
   * @returns Promise resolving to next page results
   */
  getNextPage(currentPage: SearchResultsPage): Promise<SearchResultsPage>;
  
  /**
   * Get the previous page of results
   * @param currentPage Current search results page
   * @returns Promise resolving to previous page results
   */
  getPreviousPage(currentPage: SearchResultsPage): Promise<SearchResultsPage>;
  
  /**
   * Get search statistics for the current query
   * @param query The search query
   * @param page Current page number
   * @returns Promise resolving to search statistics
   */
  getSearchStatistics(query: string, page: number): Promise<SearchStatistics>;
  
  /**
   * Check if a next page is available
   * @param currentPage Current search results page
   * @returns boolean indicating if next page exists
   */
  hasNextPage(currentPage: SearchResultsPage): boolean;
  
  /**
   * Check if a previous page is available
   * @param currentPage Current search results page
   * @returns boolean indicating if previous page exists
   */
  hasPreviousPage(currentPage: SearchResultsPage): boolean;
}

export interface ExtractedContent {
  title: string;
  url: string;
  content: string;
  extractedAt: string;
}

export interface Config {
  verbose: boolean;
  userAgent: string;
  timeout: number;
  maxRetries: number;
  rateLimitDelay: number;
  cacheEnabled: boolean;
  maxResults: number;
  log: (...args: any[]) => void;
}

export interface RCConfig {
  userAgent?: string;
  timeout?: number;
  maxRetries?: number;
  rateLimitDelay?: number;
  cacheEnabled?: boolean;
  maxResults?: number;
}

export interface CLIOptions {
  url?: string;
  verbose?: boolean;
}

export interface ContentMatch {
  lineNumber: number;
  content: string;
}

export type Platform = 'darwin' | 'win32' | 'linux';

// Exception classes for DuckDuckGo search
export class RatelimitException extends Error {
  constructor(
    public statusCode: number,
    message: string = `Rate limit exceeded (HTTP ${statusCode})`
  ) {
    super(message);
    this.name = 'RatelimitException';
  }
}

export class DuckDuckGoSearchException extends Error {
  constructor(
    public statusCode: number,
    message: string = `DuckDuckGo search failed (HTTP ${statusCode})`
  ) {
    super(message);
    this.name = 'DuckDuckGoSearchException';
  }
}