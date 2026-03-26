export interface KubernetesRule {
  apiGroups: string[];
  resources: string[];
  verbs: string[];
  resourceNames?: string[];
  nonResourceURLs?: string[];
}

export interface ClusterRoleMetadata {
  name: string;
  annotations?: Record<string, string>;
  labels?: Record<string, string>;
  creationTimestamp?: string;
  resourceVersion?: string;
  uid?: string;
}

export interface ClusterRole {
  apiVersion: string;
  kind: string;
  metadata: ClusterRoleMetadata;
  rules: KubernetesRule[];
  aggregationRule?: {
    clusterRoleSelectors: Array<{
      matchLabels: Record<string, string>;
    }>;
  };
}

export interface RuleOrigin {
  apiGroups?: string[];
  resources?: string[];
  verbs: string[];
  resourceNames?: string[];
  nonResourceURLs?: string[];
  /** 1-based start line in the YAML manifest */
  lineStart?: number;
  /** 1-based end line in the YAML manifest (inclusive) */
  lineEnd?: number;
}

export interface ResourcePermissions {
  resource: string;
  /** Kubernetes Kind resolved from API discovery (e.g. "Pod" for "pods"). Null if unknown. */
  kind: string | null;
  verbs: Set<string>;
  /** Verbs that the K8s API actually supports for this resource (from discovery). Null if unknown. */
  apiVerbs: Set<string> | null;
  /** Whether the resource exists in the API group according to discovery. null = no discovery data. */
  existsInApi: boolean | null;
  /** Maps each verb to the original rule(s) that granted it */
  verbOrigins: Map<string, RuleOrigin[]>;
  /** Aggregated resourceNames restrictions across all rules for this resource */
  resourceNames: string[];
}

export interface GroupedPermission {
  apiGroup: string;
  displayName: string;
  resources: ResourcePermissions[];
  /** Whether the API group exists in cluster discovery. null = no discovery data. */
  existsInApi: boolean | null;
}

export interface RoleSummary {
  roleName: string;
  roleKind: string;
  apiGroupCount: number;
  resourceCount: number;
  uniqueVerbs: string[];
}

export interface FilterState {
  apiGroups: string[];
  resources: string[];
  verbs: string[];
  resourceNames: string[];
  nonResourceURLs: string[];
}

export const EMPTY_FILTER: FilterState = {
  apiGroups: [],
  resources: [],
  verbs: [],
  resourceNames: [],
  nonResourceURLs: [],
};

export interface NonResourceUrlPermission {
  url: string;
  verbs: Set<string>;
  verbOrigins: Map<string, RuleOrigin[]>;
}

export type VerbCategory = "read" | "write" | "delete" | "other";

export const VERB_CATEGORIES: Record<string, { label: string; category: VerbCategory }> = {
  get: { label: "Read", category: "read" },
  list: { label: "Read", category: "read" },
  watch: { label: "Read", category: "read" },
  create: { label: "Write", category: "write" },
  update: { label: "Write", category: "write" },
  patch: { label: "Write", category: "write" },
  delete: { label: "Delete", category: "delete" },
  deletecollection: { label: "Delete", category: "delete" },
  impersonate: { label: "Other", category: "other" },
};

export const VERB_ORDER = [
  "get",
  "list",
  "watch",
  "create",
  "update",
  "patch",
  "delete",
  "deletecollection",
  "impersonate",
];
