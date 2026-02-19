'use client';

import { useState } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { MagnifyingGlassIcon, ClockIcon, ChatBubbleLeftIcon } from '@heroicons/react/24/outline';

interface SearchResult {
  id: string;
  type: 'session' | 'conversation';
  title: string;
  content: string;
  date: string;
  sessionTitle?: string;
  relevanceScore: number;
}

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([]);
      setHasSearched(false);
      return;
    }

    setIsSearching(true);
    setHasSearched(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 800));

    // Mock search results
    const mockResults: SearchResult[] = [
      {
        id: '1',
        type: 'session',
        title: 'Team Standup Meeting',
        content: 'Discussed project progress, sprint planning, and team blockers. Reviewed dashboard analytics and user feedback.',
        date: '2024-01-15',
        relevanceScore: 0.95
      },
      {
        id: '2',
        type: 'conversation',
        title: 'Q: What are the key metrics for dashboard performance?',
        content: 'A: The key metrics include page load time, user engagement rate, conversion funnel completion, and error rates. We should focus on optimizing the dashboard loading speed first.',
        date: '2024-01-15',
        sessionTitle: 'Product Review Meeting',
        relevanceScore: 0.87
      },
      {
        id: '3',
        type: 'conversation',
        title: 'Q: How can we improve team collaboration?',
        content: 'A: Consider implementing daily standups, using collaborative tools like Slack or Teams, and having regular retrospectives to identify and address blockers.',
        date: '2024-01-14',
        sessionTitle: 'Team Standup Meeting',
        relevanceScore: 0.72
      }
    ];

    // Filter results based on query
    const filteredResults = mockResults.filter(result =>
      result.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      result.content.toLowerCase().includes(searchQuery.toLowerCase())
    );

    setResults(filteredResults);
    setIsSearching(false);
  };

  const highlightText = (text: string, query: string) => {
    if (!query.trim()) return text;
    
    const regex = new RegExp(`(${query})`, 'gi');
    const parts = text.split(regex);
    
    return parts.map((part, index) => 
      regex.test(part) ? (
        <mark key={index} className="bg-yellow-200 rounded px-1">
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <DashboardLayout>
      <div className="h-full flex flex-col">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Search</h1>
              <p className="text-sm text-gray-600 mt-1">
                Search through your sessions, conversations, and transcripts
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-4xl mx-auto">
            
            {/* Search Input */}
            <div className="mb-8">
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
                </div>
                <input
                  type="text"
                  className="block w-full rounded-md border-0 py-3 pl-10 pr-3 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6"
                  placeholder="Search sessions, conversations, and more..."
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    handleSearch(e.target.value);
                  }}
                />
              </div>
            </div>

            {/* Search Results */}
            {isSearching ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-4 text-gray-600">Searching...</p>
              </div>
            ) : hasSearched ? (
              <div className="space-y-4">
                {results.length === 0 ? (
                  <div className="text-center py-12">
                    <MagnifyingGlassIcon className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No results found</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Try adjusting your search terms or check your spelling.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="mb-4">
                      <p className="text-sm text-gray-600">
                        Found {results.length} result{results.length === 1 ? '' : 's'} for &quot;{query}&quot;
                      </p>
                    </div>
                    
                    {results.map((result) => (
                      <div
                        key={result.id}
                        className="bg-white rounded-lg border border-gray-200 p-6 hover:border-gray-300 cursor-pointer transition-colors"
                      >
                        <div className="flex items-start space-x-4">
                          <div className="flex-shrink-0">
                            <div className="p-2 bg-gray-100 rounded-lg text-gray-600">
                              {result.type === 'session' ? (
                                <ClockIcon className="h-5 w-5" />
                              ) : (
                                <ChatBubbleLeftIcon className="h-5 w-5" />
                              )}
                            </div>
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-2 mb-2">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                result.type === 'session' 
                                  ? 'bg-blue-100 text-blue-800' 
                                  : 'bg-green-100 text-green-800'
                              }`}>
                                {result.type === 'session' ? 'Session' : 'Conversation'}
                              </span>
                              <span className="text-sm text-gray-500">
                                {formatDate(result.date)}
                              </span>
                              {result.sessionTitle && (
                                <>
                                  <span className="text-gray-300">•</span>
                                  <span className="text-sm text-gray-500">
                                    from {result.sessionTitle}
                                  </span>
                                </>
                              )}
                            </div>
                            
                            <h3 className="text-lg font-medium text-gray-900 mb-2">
                              {highlightText(result.title, query)}
                            </h3>
                            
                            <p className="text-sm text-gray-600 line-clamp-3">
                              {highlightText(result.content, query)}
                            </p>
                            
                            <div className="mt-3 flex items-center justify-between">
                              <div className="flex items-center space-x-2">
                                <div className="w-full bg-gray-200 rounded-full h-1.5">
                                  <div 
                                    className="bg-blue-600 h-1.5 rounded-full" 
                                    style={{ width: `${result.relevanceScore * 100}%` }}
                                  ></div>
                                </div>
                                <span className="text-xs text-gray-500">
                                  {Math.round(result.relevanceScore * 100)}% match
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>
            ) : (
              /* Search Suggestions */
              <div className="space-y-8">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Search suggestions</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      { query: 'team standup', description: 'Find all team standup meetings' },
                      { query: 'project progress', description: 'Search for project updates' },
                      { query: 'action items', description: 'Find assigned tasks and follow-ups' },
                      { query: 'Q2 planning', description: 'Look for quarterly planning discussions' }
                    ].map((suggestion, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          setQuery(suggestion.query);
                          handleSearch(suggestion.query);
                        }}
                        className="text-left p-4 border border-gray-200 rounded-lg hover:border-gray-300 hover:bg-gray-50 transition-colors"
                      >
                        <p className="font-medium text-gray-900">{suggestion.query}</p>
                        <p className="text-sm text-gray-600">{suggestion.description}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Search tips</h3>
                  <div className="bg-blue-50 rounded-lg p-4">
                    <ul className="space-y-2 text-sm text-blue-800">
                      <li>• Use quotes for exact phrases: &quot;team meeting&quot;</li>
                      <li>• Search by date: &quot;January 2024&quot; or &quot;last week&quot;</li>
                      <li>• Find conversations: &quot;What is&quot; or &quot;How to&quot;</li>
                      <li>• Search participants: &quot;@john&quot; or &quot;with sarah&quot;</li>
                    </ul>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2">Search Operators</h4>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p><code className="bg-gray-200 px-1 rounded">author:me</code> - Find your own messages</p>
                    <p><code className="bg-gray-200 px-1 rounded">before:2024-01-01</code> - Before a date</p>
                    <p><code className="bg-gray-200 px-1 rounded">after:2024-01-01</code> - After a date</p>
                    <p><code className="bg-gray-200 px-1 rounded">&quot;exact phrase&quot;</code> - Exact phrase match</p>
                  </div>
                </div>

                <div className="bg-blue-50 rounded-lg p-4">
                  <p><strong>Pro tip:</strong> Use &quot;quotes&quot; for exact phrases, use - to exclude terms, and try different keywords if you&apos;re not finding what you need.</p>
                  <p><strong>Advanced:</strong> You can search by date range using &quot;before:&quot; and &quot;after:&quot; operators.</p>
                  <p><strong>Filter:</strong> Use &quot;author:me&quot; to find only your messages, or &quot;type:question&quot; to find questions.</p>
                  <p><strong>Combine:</strong> Mix operators like &quot;AI tools&quot; author:me after:2024-01-01 for precise results.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
} 