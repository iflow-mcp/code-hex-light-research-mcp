import { Command } from 'commander';
import { LLMResearcher } from './index.js';
import { MCPResearchServer } from './mcp-server.js';
import { config } from './config.js';
import type { CLIOptions } from './types.js';

const program = new Command();

program
  .name('llmresearcher')
  .description('Light research MCP server for LLM orchestration')
  .version('1.0.0');

program
  .argument('[query]', 'Search query')
  .option('-u, --url <url>', 'Direct URL mode - extract content from specific URL')
  .option('-v, --verbose', 'Enable verbose logging')
  .option('-g, --github', 'Use GitHub Code Search instead of DuckDuckGo')
  .option('--mcp', 'Run as MCP (Model Context Protocol) server')
  .option('--language <lang>', 'Filter by programming language (e.g., javascript, python)')
  .option('--extension <ext>', 'Filter by file extension (e.g., js, py, tsx)')
  .option('--repo <repo>', 'Search in specific repository (e.g., owner/repo)')
  .option('--user <user>', 'Search in repositories owned by user')
  .option('--org <org>', 'Search in repositories owned by organization')
  .option('--filename <name>', 'Search in files with specific name')
  .option('--path <path>', 'Search in specific path')
  .option('--sort <sort>', 'Sort by: indexed, created, updated (default: indexed)')
  .option('--order <order>', 'Sort order: asc, desc (default: desc)')
  .action(async (query: string | undefined, options: CLIOptions) => {
    if (options.verbose) {
      config.verbose = true;
    }

    // Check if MCP server mode is requested
    if (options.mcp) {
      config.log('Starting MCP server mode...');
      const mcpServer = new MCPResearchServer();
      
      // Handle graceful shutdown
      process.on('SIGINT', async () => {
        config.log('Shutting down MCP server...');
        await mcpServer.close();
        process.exit(0);
      });
      
      process.on('SIGTERM', async () => {
        config.log('Shutting down MCP server...');
        await mcpServer.close();
        process.exit(0);
      });
      
      try {
        await mcpServer.start();
      } catch (error) {
        console.error('MCP server error:', (error as Error).message);
        process.exit(1);
      }
      return;
    }

    // Create researcher with appropriate searcher
    let researcher: LLMResearcher;
    if (options.github) {
      const codeSearchOptions = {
        sort: options.sort || 'indexed',
        order: options.order || 'desc',
      };
      researcher = LLMResearcher.withGitHubCodeSearch(codeSearchOptions as any);
      config.log('Using GitHub Code Search');
    } else {
      researcher = new LLMResearcher();
      config.log('Using DuckDuckGo search');
    }
    
    try {
      if (options.url) {
        // Direct URL mode (F5) - non-interactive
        const content = await researcher.extractFromUrl(options.url, false);
        console.log('\n📄 Extracted Content:');
        console.log(`Title: ${content.title}`);
        console.log(`URL: ${content.url}`);
        console.log(`Extracted: ${new Date(content.extractedAt).toLocaleString()}`);
        console.log('\n---');
        console.log(content.content);
        await researcher.cleanup();
      } else if (query) {
        // Search mode (F1)
        let finalQuery = query;
        
        // If using GitHub Code Search, build enhanced query
        if (options.github) {
          const queryParts = [query];
          
          if (options.language) queryParts.push(`language:${options.language}`);
          if (options.extension) queryParts.push(`extension:${options.extension}`);
          if (options.repo) queryParts.push(`repo:${options.repo}`);
          if (options.user) queryParts.push(`user:${options.user}`);
          if (options.org) queryParts.push(`org:${options.org}`);
          if (options.filename) queryParts.push(`filename:${options.filename}`);
          if (options.path) queryParts.push(`path:${options.path}`);
          
          finalQuery = queryParts.join(' ');
          config.log(`Enhanced query: ${finalQuery}`);
        }
        
        await researcher.searchAndDisplay(finalQuery);
      } else {
        // Interactive mode
        await researcher.interactive();
      }
    } catch (error) {
      console.error('Error:', (error as Error).message);
      process.exit(1);
    }
  });

program.parse();