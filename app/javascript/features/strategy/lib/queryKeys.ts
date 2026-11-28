export const strategyKeys = {
  all: ['strategies'] as const,
  lists: () => [...strategyKeys.all, 'list'] as const,
  details: () => [...strategyKeys.all, 'detail'] as const,
  detail: (id: number) => [...strategyKeys.details(), id] as const,
  usages: () => [...strategyKeys.all, 'usage'] as const,
  usage: (id: number) => [...strategyKeys.usages(), id] as const,
}
