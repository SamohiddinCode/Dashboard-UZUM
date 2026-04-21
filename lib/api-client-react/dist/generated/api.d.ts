import type { QueryKey, UseQueryOptions, UseQueryResult } from "@tanstack/react-query";
import type { GroupCount, HealthStatus, ListPvzParams, ManagerStat, MonthlyGrowth, PvzRecord, PvzSummary } from "./api.schemas";
import { customFetch } from "../custom-fetch";
import type { ErrorType } from "../custom-fetch";
type AwaitedInput<T> = PromiseLike<T> | T;
type Awaited<O> = O extends AwaitedInput<infer T> ? T : never;
type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];
/**
 * @summary Health check
 */
export declare const getHealthCheckUrl: () => string;
export declare const healthCheck: (options?: RequestInit) => Promise<HealthStatus>;
export declare const getHealthCheckQueryKey: () => readonly ["/api/healthz"];
export declare const getHealthCheckQueryOptions: <TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData> & {
    queryKey: QueryKey;
};
export type HealthCheckQueryResult = NonNullable<Awaited<ReturnType<typeof healthCheck>>>;
export type HealthCheckQueryError = ErrorType<unknown>;
/**
 * @summary Health check
 */
export declare function useHealthCheck<TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
/**
 * @summary Список всех ПВЗ
 */
export declare const getListPvzUrl: (params?: ListPvzParams) => string;
export declare const listPvz: (params?: ListPvzParams, options?: RequestInit) => Promise<PvzRecord[]>;
export declare const getListPvzQueryKey: (params?: ListPvzParams) => readonly ["/api/pvz/all", ...ListPvzParams[]];
export declare const getListPvzQueryOptions: <TData = Awaited<ReturnType<typeof listPvz>>, TError = ErrorType<unknown>>(params?: ListPvzParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listPvz>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof listPvz>>, TError, TData> & {
    queryKey: QueryKey;
};
export type ListPvzQueryResult = NonNullable<Awaited<ReturnType<typeof listPvz>>>;
export type ListPvzQueryError = ErrorType<unknown>;
/**
 * @summary Список всех ПВЗ
 */
export declare function useListPvz<TData = Awaited<ReturnType<typeof listPvz>>, TError = ErrorType<unknown>>(params?: ListPvzParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listPvz>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
/**
 * @summary Сводные показатели
 */
export declare const getGetPvzSummaryUrl: () => string;
export declare const getPvzSummary: (options?: RequestInit) => Promise<PvzSummary>;
export declare const getGetPvzSummaryQueryKey: () => readonly ["/api/pvz/summary"];
export declare const getGetPvzSummaryQueryOptions: <TData = Awaited<ReturnType<typeof getPvzSummary>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getPvzSummary>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getPvzSummary>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetPvzSummaryQueryResult = NonNullable<Awaited<ReturnType<typeof getPvzSummary>>>;
export type GetPvzSummaryQueryError = ErrorType<unknown>;
/**
 * @summary Сводные показатели
 */
export declare function useGetPvzSummary<TData = Awaited<ReturnType<typeof getPvzSummary>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getPvzSummary>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
/**
 * @summary ПВЗ по городам
 */
export declare const getGetPvzByCityUrl: () => string;
export declare const getPvzByCity: (options?: RequestInit) => Promise<GroupCount[]>;
export declare const getGetPvzByCityQueryKey: () => readonly ["/api/pvz/by-city"];
export declare const getGetPvzByCityQueryOptions: <TData = Awaited<ReturnType<typeof getPvzByCity>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getPvzByCity>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getPvzByCity>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetPvzByCityQueryResult = NonNullable<Awaited<ReturnType<typeof getPvzByCity>>>;
export type GetPvzByCityQueryError = ErrorType<unknown>;
/**
 * @summary ПВЗ по городам
 */
export declare function useGetPvzByCity<TData = Awaited<ReturnType<typeof getPvzByCity>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getPvzByCity>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
/**
 * @summary ПВЗ по менеджерам
 */
export declare const getGetPvzByManagerUrl: () => string;
export declare const getPvzByManager: (options?: RequestInit) => Promise<ManagerStat[]>;
export declare const getGetPvzByManagerQueryKey: () => readonly ["/api/pvz/by-manager"];
export declare const getGetPvzByManagerQueryOptions: <TData = Awaited<ReturnType<typeof getPvzByManager>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getPvzByManager>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getPvzByManager>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetPvzByManagerQueryResult = NonNullable<Awaited<ReturnType<typeof getPvzByManager>>>;
export type GetPvzByManagerQueryError = ErrorType<unknown>;
/**
 * @summary ПВЗ по менеджерам
 */
export declare function useGetPvzByManager<TData = Awaited<ReturnType<typeof getPvzByManager>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getPvzByManager>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
/**
 * @summary ПВЗ по сегментам
 */
export declare const getGetPvzBySegmentUrl: () => string;
export declare const getPvzBySegment: (options?: RequestInit) => Promise<GroupCount[]>;
export declare const getGetPvzBySegmentQueryKey: () => readonly ["/api/pvz/by-segment"];
export declare const getGetPvzBySegmentQueryOptions: <TData = Awaited<ReturnType<typeof getPvzBySegment>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getPvzBySegment>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getPvzBySegment>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetPvzBySegmentQueryResult = NonNullable<Awaited<ReturnType<typeof getPvzBySegment>>>;
export type GetPvzBySegmentQueryError = ErrorType<unknown>;
/**
 * @summary ПВЗ по сегментам
 */
export declare function useGetPvzBySegment<TData = Awaited<ReturnType<typeof getPvzBySegment>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getPvzBySegment>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
/**
 * @summary ПВЗ по статусам
 */
export declare const getGetPvzByStatusUrl: () => string;
export declare const getPvzByStatus: (options?: RequestInit) => Promise<GroupCount[]>;
export declare const getGetPvzByStatusQueryKey: () => readonly ["/api/pvz/by-status"];
export declare const getGetPvzByStatusQueryOptions: <TData = Awaited<ReturnType<typeof getPvzByStatus>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getPvzByStatus>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getPvzByStatus>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetPvzByStatusQueryResult = NonNullable<Awaited<ReturnType<typeof getPvzByStatus>>>;
export type GetPvzByStatusQueryError = ErrorType<unknown>;
/**
 * @summary ПВЗ по статусам
 */
export declare function useGetPvzByStatus<TData = Awaited<ReturnType<typeof getPvzByStatus>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getPvzByStatus>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
/**
 * @summary ПВЗ по типу договора
 */
export declare const getGetPvzByContractUrl: () => string;
export declare const getPvzByContract: (options?: RequestInit) => Promise<GroupCount[]>;
export declare const getGetPvzByContractQueryKey: () => readonly ["/api/pvz/by-contract"];
export declare const getGetPvzByContractQueryOptions: <TData = Awaited<ReturnType<typeof getPvzByContract>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getPvzByContract>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getPvzByContract>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetPvzByContractQueryResult = NonNullable<Awaited<ReturnType<typeof getPvzByContract>>>;
export type GetPvzByContractQueryError = ErrorType<unknown>;
/**
 * @summary ПВЗ по типу договора
 */
export declare function useGetPvzByContract<TData = Awaited<ReturnType<typeof getPvzByContract>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getPvzByContract>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
/**
 * @summary Рост сети по месяцам
 */
export declare const getGetPvzGrowthUrl: () => string;
export declare const getPvzGrowth: (options?: RequestInit) => Promise<MonthlyGrowth[]>;
export declare const getGetPvzGrowthQueryKey: () => readonly ["/api/pvz/growth"];
export declare const getGetPvzGrowthQueryOptions: <TData = Awaited<ReturnType<typeof getPvzGrowth>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getPvzGrowth>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getPvzGrowth>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetPvzGrowthQueryResult = NonNullable<Awaited<ReturnType<typeof getPvzGrowth>>>;
export type GetPvzGrowthQueryError = ErrorType<unknown>;
/**
 * @summary Рост сети по месяцам
 */
export declare function useGetPvzGrowth<TData = Awaited<ReturnType<typeof getPvzGrowth>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getPvzGrowth>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
/**
 * @summary Топ партнёров по количеству ПВЗ
 */
export declare const getGetTopPartnersUrl: () => string;
export declare const getTopPartners: (options?: RequestInit) => Promise<GroupCount[]>;
export declare const getGetTopPartnersQueryKey: () => readonly ["/api/pvz/top-partners"];
export declare const getGetTopPartnersQueryOptions: <TData = Awaited<ReturnType<typeof getTopPartners>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getTopPartners>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getTopPartners>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetTopPartnersQueryResult = NonNullable<Awaited<ReturnType<typeof getTopPartners>>>;
export type GetTopPartnersQueryError = ErrorType<unknown>;
/**
 * @summary Топ партнёров по количеству ПВЗ
 */
export declare function useGetTopPartners<TData = Awaited<ReturnType<typeof getTopPartners>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getTopPartners>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
/**
 * @summary ПВЗ по наличию НДС
 */
export declare const getGetPvzByNdsUrl: () => string;
export declare const getPvzByNds: (options?: RequestInit) => Promise<GroupCount[]>;
export declare const getGetPvzByNdsQueryKey: () => readonly ["/api/pvz/by-nds"];
export declare const getGetPvzByNdsQueryOptions: <TData = Awaited<ReturnType<typeof getPvzByNds>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getPvzByNds>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getPvzByNds>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetPvzByNdsQueryResult = NonNullable<Awaited<ReturnType<typeof getPvzByNds>>>;
export type GetPvzByNdsQueryError = ErrorType<unknown>;
/**
 * @summary ПВЗ по наличию НДС
 */
export declare function useGetPvzByNds<TData = Awaited<ReturnType<typeof getPvzByNds>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getPvzByNds>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export {};
//# sourceMappingURL=api.d.ts.map