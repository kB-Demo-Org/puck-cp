'use client';

import { useState, useMemo } from 'react';
import ArticleCard from '@/components/ArticleCard';
import { stripMarkdown } from '@/lib/utils/stripMarkdown';
import type { Article, ArticleWithoutContent } from '@pantheon-systems/pcc-react-sdk/server';

interface ArticlesListProps {
  articles: ArticleWithoutContent[];
}

export default function ArticlesList({ articles }: ArticlesListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'recent' | 'title'>('recent');

  // Filter and sort articles
  const filteredArticles = useMemo(() => {
    let filtered = articles;

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((article) => {
        const titleMatch = article.title?.toLowerCase().includes(query);
        const snippetMatch = article.snippet?.toLowerCase().includes(query);
        return titleMatch || snippetMatch;
      });
    }

    // Sort
    const sorted = [...filtered].sort((a, b) => {
      if (sortBy === 'recent') {
        const dateA = a.publishedDate || 0;
        const dateB = b.publishedDate || 0;
        return dateB - dateA; // Most recent first
      } else {
        // Sort by title alphabetically
        const titleA = a.title?.toLowerCase() || '';
        const titleB = b.title?.toLowerCase() || '';
        return titleA.localeCompare(titleB);
      }
    });

    return sorted;
  }, [articles, searchQuery, sortBy]);

  return (
    <div>
      {/* Search and Filter Bar */}
      <div className="mb-8 flex flex-col md:flex-row gap-4">
        {/* Search Input */}
        <div className="flex-1">
          <label htmlFor="search" className="sr-only">
            Search articles
          </label>
          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              id="search"
              placeholder="Search articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Sort Dropdown */}
        <div className="w-full md:w-48">
          <label htmlFor="sort" className="sr-only">
            Sort by
          </label>
          <select
            id="sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'recent' | 'title')}
            className="w-full px-4 py-3 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white cursor-pointer"
          >
            <option value="recent">Most Recent</option>
            <option value="title">Title (A-Z)</option>
          </select>
        </div>
      </div>

      {/* Results Count */}
      <p className="text-sm text-neutral-600 mb-6">
        {filteredArticles.length} {filteredArticles.length === 1 ? 'article' : 'articles'}
        {searchQuery && ` found for "${searchQuery}"`}
      </p>

      {/* Articles Grid */}
      {filteredArticles.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredArticles.map((article) => (
            <ArticleCard
              key={article.id}
              id={article.id}
              title={article.title}
              snippet={article.snippet ? stripMarkdown(article.snippet) : undefined}
              imageUrl={article.metadata?.image as string | undefined}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <svg
            className="mx-auto w-16 h-16 text-neutral-300 mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <p className="text-neutral-600 text-lg">
            No articles found matching "{searchQuery}"
          </p>
          <button
            onClick={() => setSearchQuery('')}
            className="mt-4 text-primary-500 hover:text-primary-600 font-medium"
          >
            Clear search
          </button>
        </div>
      )}
    </div>
  );
}
