import React from "react";
import { cn } from "../lib/utils";

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

export function Skeleton({ className, ...props }: SkeletonProps) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-gray-200/60", className)}
      {...props}
    />
  );
}

export function PostSkeleton() {
  return (
    <div className="card-resetly p-6 space-y-6">
      <div className="flex items-center space-x-4">
        <Skeleton className="w-12 h-12 rounded-xl" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-20" />
        </div>
      </div>
      <div className="space-y-3">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>
      <Skeleton className="h-48 w-full rounded-2xl" />
      <div className="flex justify-between pt-6 border-t border-brand-border">
        <Skeleton className="h-8 w-20 rounded-xl" />
        <Skeleton className="h-8 w-20 rounded-xl" />
        <Skeleton className="h-8 w-20 rounded-xl" />
        <Skeleton className="h-8 w-20 rounded-xl" />
      </div>
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="space-y-6">
      <div className="card-resetly overflow-hidden">
        <Skeleton className="h-48 w-full" />
        <div className="px-8 pb-8 relative">
          <div className="absolute -top-16 left-8">
            <Skeleton className="w-32 h-32 rounded-3xl border-4 border-white shadow-lg" />
          </div>
          <div className="pt-20 flex justify-between items-start">
            <div className="space-y-3">
              <Skeleton className="h-8 w-48" />
              <Skeleton className="h-4 w-64" />
              <Skeleton className="h-4 w-32" />
            </div>
            <div className="flex space-x-3">
              <Skeleton className="h-10 w-32 rounded-xl" />
              <Skeleton className="h-10 w-32 rounded-xl" />
            </div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 space-y-6">
          <div className="card-resetly p-6 space-y-4">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-20 w-full" />
          </div>
        </div>
        <div className="md:col-span-2 space-y-6">
          <PostSkeleton />
          <PostSkeleton />
        </div>
      </div>
    </div>
  );
}

export function NetworkSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-3 space-y-6">
          <div className="card-resetly p-6 space-y-4">
            <Skeleton className="h-4 w-32" />
            <div className="space-y-2">
              <Skeleton className="h-10 w-full rounded-xl" />
              <Skeleton className="h-10 w-full rounded-xl" />
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>
          </div>
        </div>
        <div className="md:col-span-9 space-y-6">
          <div className="card-resetly p-6 space-y-6">
            <Skeleton className="h-6 w-48" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="border border-brand-border rounded-2xl p-6 space-y-4">
                  <Skeleton className="w-20 h-20 rounded-3xl mx-auto" />
                  <Skeleton className="h-4 w-3/4 mx-auto" />
                  <Skeleton className="h-3 w-1/2 mx-auto" />
                  <Skeleton className="h-10 w-full rounded-xl" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function MessagingSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-10 h-[calc(100vh-120px)]">
      <div className="card-resetly h-full grid grid-cols-1 md:grid-cols-12 overflow-hidden shadow-2xl">
        <div className="md:col-span-4 border-r border-brand-border flex flex-col bg-white">
          <div className="p-6 border-b border-brand-border space-y-4">
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-10 w-full rounded-xl" />
          </div>
          <div className="flex-grow p-4 space-y-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center space-x-3 p-3">
                <Skeleton className="w-12 h-12 rounded-xl" />
                <div className="flex-grow space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-3 w-32" />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="md:col-span-8 flex flex-col bg-brand-bg/30">
          <div className="p-6 border-b border-brand-border flex items-center space-x-4 bg-white">
            <Skeleton className="w-10 h-10 rounded-xl" />
            <Skeleton className="h-4 w-32" />
          </div>
          <div className="flex-grow p-8 space-y-6">
            <div className="flex justify-start">
              <Skeleton className="h-12 w-48 rounded-2xl" />
            </div>
            <div className="flex justify-end">
              <Skeleton className="h-12 w-64 rounded-2xl" />
            </div>
            <div className="flex justify-start">
              <Skeleton className="h-12 w-32 rounded-2xl" />
            </div>
          </div>
          <div className="p-6 bg-white border-t border-brand-border">
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function NotificationSkeleton() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <div className="card-resetly overflow-hidden">
        <div className="p-6 border-b border-brand-border">
          <Skeleton className="h-6 w-32" />
        </div>
        <div className="divide-y divide-brand-border">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="p-6 flex items-start space-x-4">
              <Skeleton className="w-12 h-12 rounded-xl flex-shrink-0" />
              <div className="flex-grow space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function EventSkeleton() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <div className="flex justify-between items-center mb-10">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-12 w-40 rounded-xl" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="card-resetly overflow-hidden h-[400px]">
            <Skeleton className="h-32 w-full" />
            <div className="p-6 space-y-4">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-1/2" />
              </div>
              <div className="pt-4 border-t border-brand-border flex justify-between items-center">
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-4 w-16" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-3 space-y-6">
          <div className="card-resetly p-6 space-y-4">
            <Skeleton className="h-4 w-32" />
            <div className="space-y-2">
              <Skeleton className="h-10 w-full rounded-xl" />
              <Skeleton className="h-10 w-full rounded-xl" />
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>
          </div>
        </div>
        <div className="md:col-span-9 space-y-6">
          <div className="card-resetly p-6 space-y-6">
            <Skeleton className="h-6 w-48" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="border border-brand-border rounded-2xl overflow-hidden flex flex-col h-[280px]">
                  <Skeleton className="h-24 w-full" />
                  <div className="p-4 space-y-3 flex-grow">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                  <div className="p-4 pt-0">
                    <Skeleton className="h-8 w-full rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
