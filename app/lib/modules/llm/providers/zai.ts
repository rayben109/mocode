// app/lib/modules/llm/providers/zai.ts
import { BaseProvider } from '~/lib/modules/llm/base-provider';
import type { ModelInfo } from '~/lib/modules/llm/types';
import type { IProviderSetting } from '~/types/model';
import type { LanguageModelV1 } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';

export default class ZAIProvider extends BaseProvider {
  name = 'ZAI';
  getApiKeyLink = 'https://z.ai/';
  config = {
    baseUrlKey: 'ZAI_API_BASE_URL',
    apiTokenKey: 'ZAI_API_KEY',
  };
  staticModels: ModelInfo[] = [
    { name: 'glm-4.5', label: 'GLM-4.5 (Z.AI)', provider: 'ZAI', maxTokenAllowed: 128000 },
    { name: 'glm-4.5-air', label: 'GLM-4.5 Air', provider: 'ZAI', maxTokenAllowed: 128000 },
    { name: 'glm-4-1', label: 'GLM-4.1 (Z.AI)', provider: 'ZAI', maxTokenAllowed: 8000 },
    { name: 'glm-4', label: 'GLM-4', provider: 'ZAI', maxTokenAllowed: 8000 },
    { name: 'glm-4-air', label: 'GLM-4 Air', provider: 'ZAI', maxTokenAllowed: 8000 },
    { name: 'glm-4-flash', label: 'GLM-4 Flash', provider: 'ZAI', maxTokenAllowed: 8000 },
    { name: 'glm-4-plus', label: 'GLM-4 Plus', provider: 'ZAI', maxTokenAllowed: 8000 },
    { name: 'glm-4v', label: 'GLM-4V', provider: 'ZAI', maxTokenAllowed: 8000 },
  ];

  async getDynamicModels(
    apiKeys?: Record<string, string>,
    settings?: IProviderSetting,
    serverEnv: Record<string, string> = {},
  ): Promise<ModelInfo[]> {
    const { baseUrl, apiKey } = this.getProviderBaseUrlAndKey({
      apiKeys,
      providerSettings: settings,
      serverEnv,
      defaultBaseUrlKey: 'ZAI_API_BASE_URL',
      defaultApiTokenKey: 'ZAI_API_KEY',
    });

    if (!baseUrl || !apiKey) {
      return [];
    }

    try {
      const response = await fetch(`${baseUrl}/models`, {
        headers: {
          Authorization: `Bearer ${apiKey}`,
        },
      });

      if (!response.ok) {
        console.warn(`ZAI models API returned ${response.status}: ${response.statusText}`);
        return this.staticModels;
      }

      const res = (await response.json()) as any;

      if (res.data && Array.isArray(res.data)) {
        return res.data.map((model: any) => {
          // GLM-4.5 models have 128K context window, others have 8K
          const maxTokenAllowed = model.id.includes('4.5') ? 128000 : 8000;
          return {
            name: model.id,
            label: model.id,
            provider: this.name,
            maxTokenAllowed,
          };
        });
      }

      return this.staticModels;
    } catch (error) {
      console.error('Error fetching ZAI models:', error);
      return this.staticModels;
    }
  }

  getModelInstance(options: {
    model: string;
    serverEnv: Env;
    apiKeys?: Record<string, string>;
    providerSettings?: Record<string, IProviderSetting>;
  }): LanguageModelV1 {
    const { model, serverEnv, apiKeys, providerSettings } = options;
    const { baseUrl, apiKey } = this.getProviderBaseUrlAndKey({
      apiKeys,
      providerSettings: providerSettings?.[this.name],
      serverEnv: serverEnv as any,
      defaultBaseUrlKey: 'ZAI_API_BASE_URL',
      defaultApiTokenKey: 'ZAI_API_KEY',
    });

    if (!baseUrl || !apiKey) {
      throw new Error(`Missing configuration for ${this.name} provider`);
    }

    // Create ZAI-specific OpenAI client with custom configuration
    const zai = createOpenAI({
      apiKey,
      baseURL: baseUrl,

      // Custom fetch implementation to handle ZAI-specific parameters
      fetch: async (url, options) => {
        if (options?.body) {
          try {
            const body = JSON.parse(options.body as string);

            // Remove or modify parameters that ZAI doesn't support
            delete body.logit_bias;
            delete body.logprobs;
            delete body.top_logprobs;
            delete body.user;
            delete body.parallel_tool_calls;
            delete body.frequency_penalty;
            delete body.presence_penalty;
            delete body.response_format;
            delete body.seed;
            delete body.max_completion_tokens;
            delete body.store;
            delete body.metadata;
            delete body.prediction;
            delete body.reasoning_effort;
            delete body.functions;
            delete body.function_call;

            // Handle max_tokens - limit to reasonable values for ZAI
            if (body.max_tokens) {
              // For GLM-4.5 models, limit to 32K, for others limit to 4K
              const isGLM45 = model.includes('4.5');
              body.max_tokens = Math.min(body.max_tokens, isGLM45 ? 32000 : 4000);
            }

            // Ensure temperature is within acceptable range
            if (body.temperature !== undefined) {
              body.temperature = Math.max(0.01, Math.min(1.0, body.temperature));
            }

            options.body = JSON.stringify(body);
          } catch (e) {
            console.warn('Failed to modify request body for ZAI:', e);
          }
        }

        return fetch(url, options);
      },
    });

    return zai(model);
  }
}
