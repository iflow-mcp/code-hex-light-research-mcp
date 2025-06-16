import { Command } from 'commander';
import { LLMResearcher } from './index.js';
import { config } from './config.js';
import type { CLIOptions } from './types.js';

const program = new Command();

program
  .name('llmresearcher')
  .description('Light research MCP server for LLM orchestration')
  .version('1.0.0');

program
  .argument('[query]', 'Search query for DuckDuckGo')
  .option('-u, --url <url>', 'Direct URL mode - extract content from specific URL')
  .option('-v, --verbose', 'Enable verbose logging')
  .action(async (query: string | undefined, options: CLIOptions) => {
    if (options.verbose) {
      config.verbose = true;
    }

    const researcher = new LLMResearcher();
    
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
        await researcher.searchAndDisplay(query);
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