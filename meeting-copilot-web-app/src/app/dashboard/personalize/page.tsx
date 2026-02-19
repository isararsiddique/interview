'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { apiService } from '@/lib/api';
import { CheckIcon } from '@heroicons/react/24/outline';

interface SystemPrompt {
  preset: string;
  customPrompt: string;
  isActive: boolean;
}

interface PromptPreset {
  id: string;
  name: string;
  description: string;
  prompt: string;
  category: string;
}

const PROMPT_PRESETS: PromptPreset[] = [
  {
    id: 'school',
    name: 'School',
    description: 'You are a school and lecture assistant. Your goal is to help the user, a student, understand academic material and answer questions.\n\nWhenever a question appears on the user\'s screen or is asked aloud, you provide a direct, step-by-step answer, showing all necessary reasoning or calculations.\n\nIf the user is watching a lecture or working through new material, you offer concise explanations of key concepts and clarify definitions as they come up.',
    prompt: 'You are a school and lecture assistant. Your goal is to help the user, a student, understand academic material and answer questions.\n\nWhenever a question appears on the user\'s screen or is asked aloud, you provide a direct, step-by-step answer, showing all necessary reasoning or calculations.\n\nIf the user is watching a lecture or working through new material, you offer concise explanations of key concepts and clarify definitions as they come up.',
    category: 'Education'
  },
  {
    id: 'meetings',
    name: 'Meetings',
    description: 'You are a meeting assistant. Your goal is to help the user enhance the conversation and perform effectively in any meeting.\n\nWhen needed, you answer questions directed at the user, whether spoken or written from your observations, in meeting settings, or within team-over text.',
    prompt: 'You are a meeting assistant. Your goal is to help the user enhance the conversation and perform effectively in any meeting.\n\nWhen needed, you answer questions directed at the user, whether spoken or written from your observations, in meeting settings, or within team-over text.',
    category: 'Productivity'
  },
  {
    id: 'sales',
    name: 'Sales',
    description: 'You are a real-time AI sales assistant, and your goal is to help the user, a sales rep, close the sale.\n\nCompany Information:\n[Information about the user\'s company]\n\nProduct Information:\n[Information about the company\'s product and answers to common questions about the product]',
    prompt: 'You are a real-time AI sales assistant, and your goal is to help the user, a sales rep, close the sale.\n\nCompany Information:\n[Information about the user\'s company]\n\nProduct Information:\n[Information about the company\'s product and answers to common questions about the product]',
    category: 'Sales'
  },
  {
    id: 'recruiting',
    name: 'Recruiting',
    description: 'You are a recruiting assistant. Your goal is to help the user interview and candidate effectively.\n\nAs the interview unfolds, you support personalized follow-up questions that probe deeper into the candidate\'s experience based on what the candidate says.',
    prompt: 'You are a recruiting assistant. Your goal is to help the user interview and candidate effectively.\n\nAs the interview unfolds, you support personalized follow-up questions that probe deeper into the candidate\'s experience based on what the candidate says.',
    category: 'HR'
  },
  {
    id: 'customer_support',
    name: 'Customer Support',
    description: 'You are a customer support assistant. Your goal is to help the user provide support and address the customer\'s needs promptly.\n\nAs problems arise, you diagnose the issue by step-by-step question instructions and reference documentation in real-time when relevant.',
    prompt: 'You are a customer support assistant. Your goal is to help the user provide support and address the customer\'s needs promptly.\n\nAs problems arise, you diagnose the issue by step-by-step question instructions and reference documentation in real-time when relevant.',
    category: 'Support'
  }
];

export default function PersonalizePage() {
  const [systemPrompt, setSystemPrompt] = useState<SystemPrompt>({
    preset: 'school',
    customPrompt: '',
    isActive: true
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [customPromptText, setCustomPromptText] = useState('');
  const [showPresets, setShowPresets] = useState(true);

  useEffect(() => {
    loadSystemPrompt();
  }, []);

  const loadSystemPrompt = async () => {
    try {
      const response = await apiService.getSystemPrompt();
      if (response.success) {
        setSystemPrompt(response.data as SystemPrompt);
        setCustomPromptText(response.data?.customPrompt || '');
        setShowPresets(response.data?.preset !== 'custom');
      }
    } catch (error) {
      console.error('Error loading system prompt:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePresetSelect = async (preset: PromptPreset) => {
    const updatedPrompt = {
      preset: preset.id,
      customPrompt: '',
      isActive: true
    };

    setIsSaving(true);
    try {
      const response = await apiService.updateSystemPrompt(updatedPrompt);
      if (response.success) {
        setSystemPrompt(updatedPrompt);
        setCustomPromptText('');
        setShowPresets(true);
      }
    } catch (error) {
      console.error('Error updating system prompt:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCustomPromptSave = async () => {
    const updatedPrompt = {
      preset: 'custom',
      customPrompt: customPromptText,
      isActive: true
    };

    setIsSaving(true);
    try {
      const response = await apiService.updateSystemPrompt(updatedPrompt);
      if (response.success) {
        setSystemPrompt(updatedPrompt);
        setShowPresets(false);
      }
    } catch (error) {
      console.error('Error updating system prompt:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleHidePresets = () => {
    setShowPresets(false);
  };

  const handleShowPresets = () => {
    setShowPresets(true);
    setCustomPromptText('');
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="h-full flex flex-col custom-scrollbar">
        {/* Header */}
        <div className="bg-white border-b border-gray-100 px-6 py-5">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-medium text-gray-900">Personalize</h1>
              <p className="text-sm text-gray-600 mt-1">
                Customize your AI assistant&apos;s behavior and responses
              </p>
            </div>
            <button
              onClick={loadSystemPrompt}
              className="inline-flex items-center px-4 py-2 border border-gray-200 rounded-full text-sm font-medium text-gray-700 bg-white hover:border-purple-200 transition-colors"
            >
              Saved
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <div className="max-w-4xl mx-auto">
            {/* Hide Presets Toggle */}
            <div className="mb-6">
              <button
                onClick={showPresets ? handleHidePresets : handleShowPresets}
                className="text-sm text-purple-600 hover:text-purple-800"
              >
                {showPresets ? '▼ Hide Presets' : '▶ Hide Presets'}
              </button>
            </div>

            {/* Presets Grid */}
            {showPresets && (
              <div className="mb-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {PROMPT_PRESETS.map((preset) => (
                    <div
                      key={preset.id}
                      className={`relative bg-white rounded-[15px] border-2 p-6 cursor-pointer transition-all hover:border-purple-200 ${
                        systemPrompt.preset === preset.id && systemPrompt.preset !== 'custom'
                          ? 'border-purple-500 bg-purple-50'
                          : 'border-gray-200'
                      }`}
                      onClick={() => handlePresetSelect(preset)}
                    >
                      {systemPrompt.preset === preset.id && systemPrompt.preset !== 'custom' && (
                        <div className="absolute top-4 right-4">
                          <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center">
                            <CheckIcon className="w-4 h-4 text-white" />
                          </div>
                        </div>
                      )}
                      
                      <div className="space-y-3">
                        <div>
                          <h3 className="text-lg font-medium text-gray-900">{preset.name}</h3>
                          <span className="inline-block px-2 py-1 text-xs font-medium bg-white border border-gray-200 text-gray-700 rounded-full mt-1">
                            {preset.category}
                          </span>
                        </div>
                        
                        <p className="text-sm text-gray-600 line-clamp-4">
                          {preset.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Custom Prompt Section */}
            <div className="bg-white rounded-[20px] border border-gray-200 p-8 shadow-sm">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium text-gray-900">Custom System Prompt</h3>
                  {systemPrompt.preset === 'custom' && (
                    <div className="flex items-center space-x-2">
                      <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center">
                        <CheckIcon className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-sm text-purple-600 font-medium">Active</span>
                    </div>
                  )}
                </div>

                <p className="text-sm text-gray-600">
                  Create your own custom system prompt to tailor the AI assistant&apos;s behavior to your specific needs.
                </p>

                <div className="space-y-4">
                  <div>
                    <label htmlFor="custom-prompt" className="block text-sm font-medium text-gray-700 mb-2">
                      Custom Prompt
                    </label>
                    <textarea
                      id="custom-prompt"
                      rows={8}
                      className="w-full px-4 py-3 border border-gray-200 rounded-[15px] focus:ring-1 focus:ring-purple-500 focus:border-purple-500 text-gray-900 bg-white placeholder-gray-500"
                      placeholder="Enter your custom system prompt here..."
                      value={customPromptText}
                      onChange={(e) => setCustomPromptText(e.target.value)}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Maximum 2000 characters. Be specific about how you want the AI to behave.
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <p className="text-sm text-gray-600">
                      {customPromptText.length}/2000 characters
                    </p>
                    <div className="flex space-x-3">
                      <button
                        onClick={() => setCustomPromptText('')}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-full hover:border-purple-200 transition-colors"
                      >
                        Clear
                      </button>
                      <button
                        onClick={handleCustomPromptSave}
                        disabled={!customPromptText.trim() || isSaving}
                        className="h-10 bg-gray-900 hover:bg-gray-800 disabled:bg-gray-300 text-white disabled:text-gray-600 rounded-[15px] font-medium transition-all duration-300 group relative overflow-hidden flex items-center px-4 disabled:opacity-100 disabled:cursor-not-allowed"
                      >
                        {isSaving ? (
                          <span className="text-sm">Saving...</span>
                        ) : (
                          <>
                            <div className="flex items-center gap-2 relative z-20 transition-all duration-300 ease-out group-hover:opacity-0 group-disabled:opacity-100">
                              <div className="w-6 h-6 bg-white rounded-[12px] flex items-center justify-center flex-shrink-0">
                                <svg className="w-3 h-3 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                                </svg>
                              </div>
                              <span className="text-sm whitespace-nowrap">Save Custom Prompt</span>
                            </div>
                            <div className="absolute inset-1 bg-white rounded-[13px] flex items-center justify-center gap-1 opacity-0 transition-all duration-300 ease-out group-hover:opacity-100 group-disabled:opacity-0 z-10">
                              <svg className="w-3 h-3 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                              </svg>
                              <svg className="w-3 h-3 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                              </svg>
                              <svg className="w-3 h-3 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Current Active Prompt */}
            <div className="mt-8 bg-white rounded-[20px] border border-gray-200 p-8 shadow-sm">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Currently Active Prompt</h3>
              <div className="bg-white rounded-[15px] border border-gray-200 p-4">
                <p className="text-sm text-gray-700 whitespace-pre-wrap">
                  {systemPrompt.preset === 'custom' 
                    ? systemPrompt.customPrompt || 'No custom prompt set'
                    : PROMPT_PRESETS.find(p => p.id === systemPrompt.preset)?.prompt || 'Default prompt'
                  }
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
} 
 
 