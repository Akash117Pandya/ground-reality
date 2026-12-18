import { constituencies, issues, citizenReports, newsRecords } from '@/data'
import { activityRecords } from '@/data/activity'

export type SourceHealth = 'Healthy' | 'Warning' | 'Failed' | 'Inactive' | 'Pending Configuration'
export type PipelineStatus = 'Idle' | 'Queued' | 'Running' | 'Completed' | 'Failed' | 'Paused' | 'Cancelled'

export interface DataSource {
  source_id: string
  source_name: string
  description: string
  source_category: string
  source_type: string
  geographic_coverage: string
  update_frequency: string
  data_format: string
  last_sync: string
  record_count: number
  health_status: SourceHealth
  data_owner: string
  source_url: string
  expected_schema: string[]
  linked_pipeline: string
  linked_dataset: string
  data_quality_score: number
}

export interface SourceField {
  field_name: string
  data_type: string
  nullable: boolean
  example_value: string
  description: string
  required: boolean
  validation_status: 'Valid' | 'Warning' | 'Invalid'
}

export interface Pipeline {
  pipeline_id: string
  pipeline_name: string
  description: string
  category: string
  source_ids: string[]
  destination_dataset: string
  execution_frequency: string
  last_execution: string
  next_execution: string
  status: PipelineStatus
  average_duration: number
  success_rate: number
  records_processed: number
  error_count: number
}

export interface PipelineExecution {
  execution_id: string
  pipeline_id: string
  pipeline_name: string
  started_at: string
  completed_at: string
  status: PipelineStatus
  input_count: number
  output_count: number
  failed_count: number
  duration: number
}

export interface PipelineStage {
  stage_id: string
  pipeline_id: string
  stage_name: string
  stage_order: number
  input_count: number
  output_count: number
  status: PipelineStatus
  duration: number
  validation_result: string
}

export interface LogEntry {
  log_id: string
  execution_id: string
  timestamp: string
  level: 'INFO' | 'WARNING' | 'ERROR' | 'DEBUG'
  stage: string
  message: string
}

export interface ValidationResult {
  validation_id: string
  execution_id: string
  record_id: string
  validation_rule: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  status: 'passed' | 'failed'
  message: string
}

export interface DataQualityMetric {
  metric_id: string
  dataset_id: string
  metric_name: string
  metric_value: number
  calculation_method: string
  measured_at: string
}

export interface DataLineageNode {
  node_id: string
  node_name: string
  node_type: 'source' | 'dataset' | 'module'
  upstream: string[]
  downstream: string[]
  last_updated: string
  quality_status: string
}

function hash(value: string): number {
  return value.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0)
}

export const initialDataSources: DataSource[] = [
  { source_id: 'SRC-001', source_name: 'Government Open Data Portal', description: 'Synthetic government open data feed.', source_category: 'Government Open Data', source_type: 'REST API', geographic_coverage: 'Statewide', update_frequency: 'Daily', data_format: 'JSON', last_sync: '2026-12-12T08:00:00', record_count: 1240, health_status: 'Healthy', data_owner: 'Data Governance Team', source_url: 'https://example.gov/data', expected_schema: ['record_id', 'constituency_id', 'category', 'timestamp'], linked_pipeline: 'PL-008', linked_dataset: 'government_dataset', data_quality_score: 94 },
  { source_id: 'SRC-002', source_name: 'Citizen Complaint Portal', description: 'Synthetic citizen grievance records.', source_category: 'Citizen Complaint Portals', source_type: 'REST API', geographic_coverage: 'All constituencies', update_frequency: 'Hourly', data_format: 'JSON', last_sync: '2026-12-12T09:30:00', record_count: citizenReports.length, health_status: 'Healthy', data_owner: 'Public Services Team', source_url: 'https://example.gov/complaints', expected_schema: ['report_id', 'issue_category', 'constituency_id', 'timestamp'], linked_pipeline: 'PL-003', linked_dataset: 'complaints', data_quality_score: 91 },
  { source_id: 'SRC-003', source_name: 'Local News Aggregator', description: 'Synthetic local news articles.', source_category: 'Local News Sources', source_type: 'REST API', geographic_coverage: 'All constituencies', update_frequency: 'Every 4 hours', data_format: 'JSON', last_sync: '2026-12-12T07:15:00', record_count: newsRecords.length, health_status: 'Warning', data_owner: 'Media Monitoring Team', source_url: 'https://example.news/feed', expected_schema: ['news_id', 'headline', 'publication_date', 'issue_category'], linked_pipeline: 'PL-001', linked_dataset: 'news_articles', data_quality_score: 86 },
  { source_id: 'SRC-004', source_name: 'Public Social Media Feed', description: 'Synthetic public discussion records.', source_category: 'Public Social Media Data', source_type: 'REST API', geographic_coverage: 'All constituencies', update_frequency: 'Hourly', data_format: 'JSON', last_sync: '2026-12-12T10:00:00', record_count: activityRecords.filter((record) => record.source_type === 'social').length, health_status: 'Healthy', data_owner: 'Social Listening Team', source_url: 'https://example.social/feed', expected_schema: ['record_id', 'content', 'timestamp', 'issue_category'], linked_pipeline: 'PL-002', linked_dataset: 'social_discussions', data_quality_score: 89 },
  { source_id: 'SRC-005', source_name: 'Geographic Boundary Service', description: 'Synthetic geographic boundaries.', source_category: 'Geographic Data', source_type: 'Database', geographic_coverage: 'Statewide', update_frequency: 'Weekly', data_format: 'GeoJSON', last_sync: '2026-12-08T00:00:00', record_count: constituencies.length * 4, health_status: 'Healthy', data_owner: 'GIS Team', source_url: '', expected_schema: ['geographic_id', 'geographic_name', 'latitude', 'longitude'], linked_pipeline: 'PL-004', linked_dataset: 'geographic_entities', data_quality_score: 97 },
  { source_id: 'SRC-006', source_name: 'Internal CSV Uploads', description: 'Synthetic manual uploads.', source_category: 'Internal Data Uploads', source_type: 'CSV Upload', geographic_coverage: 'Selected constituencies', update_frequency: 'Manual', data_format: 'CSV', last_sync: '2026-12-10T14:00:00', record_count: 320, health_status: 'Pending Configuration', data_owner: 'Operations Team', source_url: '', expected_schema: ['record_id', 'constituency_id', 'category'], linked_pipeline: 'PL-005', linked_dataset: 'manual_uploads', data_quality_score: 78 },
  { source_id: 'SRC-007', source_name: 'Reference Dataset Repository', description: 'Synthetic reference datasets.', source_category: 'Reference Datasets', source_type: 'Database', geographic_coverage: 'Statewide', update_frequency: 'Monthly', data_format: 'JSON', last_sync: '2026-12-01T00:00:00', record_count: issues.length, health_status: 'Healthy', data_owner: 'Data Platform Team', source_url: '', expected_schema: ['issue_id', 'issue_category', 'severity'], linked_pipeline: 'PL-008', linked_dataset: 'issues', data_quality_score: 96 },
  { source_id: 'SRC-008', source_name: 'Complaint Portal Mirror', description: 'Synthetic complaint mirror.', source_category: 'Citizen Complaint Portals', source_type: 'Database', geographic_coverage: 'All constituencies', update_frequency: 'Daily', data_format: 'JSON', last_sync: '2026-12-11T22:00:00', record_count: citizenReports.length, health_status: 'Failed', data_owner: 'Public Services Team', source_url: '', expected_schema: ['report_id', 'issue_category', 'timestamp'], linked_pipeline: 'PL-003', linked_dataset: 'complaints', data_quality_score: 72 },
]

export const sourceFields: Record<string, SourceField[]> = {
  'SRC-001': [
    { field_name: 'record_id', data_type: 'string', nullable: false, example_value: 'REC-001', description: 'Record identifier', required: true, validation_status: 'Valid' },
    { field_name: 'constituency_id', data_type: 'string', nullable: false, example_value: 'CP-001', description: 'Constituency identifier', required: true, validation_status: 'Valid' },
    { field_name: 'category', data_type: 'string', nullable: false, example_value: 'Water Supply', description: 'Issue category', required: true, validation_status: 'Valid' },
    { field_name: 'timestamp', data_type: 'string', nullable: false, example_value: '2026-12-12', description: 'Record timestamp', required: true, validation_status: 'Valid' },
  ],
}

export const initialPipelines: Pipeline[] = [
  { pipeline_id: 'PL-001', pipeline_name: 'News Ingestion Pipeline', description: 'Ingests synthetic news records.', category: 'Ingestion', source_ids: ['SRC-003'], destination_dataset: 'news_articles', execution_frequency: 'Every 4 hours', last_execution: '2026-12-12T07:20:00', next_execution: '2026-12-12T11:20:00', status: 'Completed', average_duration: 45, success_rate: 96, records_processed: newsRecords.length, error_count: 1 },
  { pipeline_id: 'PL-002', pipeline_name: 'Social Discussion Processing Pipeline', description: 'Processes synthetic social discussions.', category: 'Processing', source_ids: ['SRC-004'], destination_dataset: 'social_discussions', execution_frequency: 'Hourly', last_execution: '2026-12-12T10:05:00', next_execution: '2026-12-12T11:05:00', status: 'Completed', average_duration: 30, success_rate: 98, records_processed: activityRecords.filter((record) => record.source_type === 'social').length, error_count: 0 },
  { pipeline_id: 'PL-003', pipeline_name: 'Complaint Data Ingestion Pipeline', description: 'Ingests synthetic complaint records.', category: 'Ingestion', source_ids: ['SRC-002', 'SRC-008'], destination_dataset: 'complaints', execution_frequency: 'Hourly', last_execution: '2026-12-12T09:35:00', next_execution: '2026-12-12T10:35:00', status: 'Failed', average_duration: 60, success_rate: 88, records_processed: citizenReports.length, error_count: 3 },
  { pipeline_id: 'PL-004', pipeline_name: 'Geographic Data Processing Pipeline', description: 'Processes synthetic geographic data.', category: 'Processing', source_ids: ['SRC-005'], destination_dataset: 'geographic_entities', execution_frequency: 'Weekly', last_execution: '2026-12-08T00:10:00', next_execution: '2026-12-15T00:10:00', status: 'Completed', average_duration: 120, success_rate: 100, records_processed: constituencies.length * 4, error_count: 0 },
  { pipeline_id: 'PL-005', pipeline_name: 'Data Cleaning Pipeline', description: 'Cleans synthetic records.', category: 'Transformation', source_ids: ['SRC-006'], destination_dataset: 'cleaned_records', execution_frequency: 'Daily', last_execution: '2026-12-11T23:00:00', next_execution: '2026-12-12T23:00:00', status: 'Paused', average_duration: 90, success_rate: 92, records_processed: 320, error_count: 2 },
  { pipeline_id: 'PL-006', pipeline_name: 'Duplicate Detection Pipeline', description: 'Detects duplicate candidates.', category: 'Quality', source_ids: ['SRC-002', 'SRC-003', 'SRC-004'], destination_dataset: 'duplicate_candidates', execution_frequency: 'Daily', last_execution: '2026-12-12T01:00:00', next_execution: '2026-12-13T01:00:00', status: 'Completed', average_duration: 75, success_rate: 95, records_processed: 420, error_count: 1 },
  { pipeline_id: 'PL-007', pipeline_name: 'Issue Classification Pipeline', description: 'Classifies issues.', category: 'Analytics', source_ids: ['SRC-001', 'SRC-002'], destination_dataset: 'issues', execution_frequency: 'Daily', last_execution: '2026-12-12T02:00:00', next_execution: '2026-12-13T02:00:00', status: 'Completed', average_duration: 110, success_rate: 97, records_processed: issues.length, error_count: 0 },
  { pipeline_id: 'PL-008', pipeline_name: 'Semantic Data Integration Pipeline', description: 'Integrates semantic datasets.', category: 'Integration', source_ids: ['SRC-001', 'SRC-007'], destination_dataset: 'semantic_dataset', execution_frequency: 'Weekly', last_execution: '2026-12-08T03:00:00', next_execution: '2026-12-15T03:00:00', status: 'Idle', average_duration: 200, success_rate: 99, records_processed: activityRecords.length, error_count: 0 },
  { pipeline_id: 'PL-009', pipeline_name: 'Intelligence Aggregation Pipeline', description: 'Aggregates intelligence metrics.', category: 'Analytics', source_ids: ['SRC-002', 'SRC-003', 'SRC-004'], destination_dataset: 'intelligence_metrics', execution_frequency: 'Daily', last_execution: '2026-12-12T04:00:00', next_execution: '2026-12-13T04:00:00', status: 'Completed', average_duration: 85, success_rate: 96, records_processed: 980, error_count: 1 },
  { pipeline_id: 'PL-010', pipeline_name: 'Report Data Preparation Pipeline', description: 'Prepares report data.', category: 'Reporting', source_ids: ['SRC-002', 'SRC-003', 'SRC-004', 'SRC-007'], destination_dataset: 'report_data', execution_frequency: 'Daily', last_execution: '2026-12-12T05:00:00', next_execution: '2026-12-13T05:00:00', status: 'Completed', average_duration: 95, success_rate: 97, records_processed: 1100, error_count: 0 },
]

export const pipelineStages = (pipelineId: string): PipelineStage[] => {
  const seed = hash(pipelineId)
  const base = 1000 + (seed % 500)
  return [
    { stage_id: `${pipelineId}-S1`, pipeline_id: pipelineId, stage_name: 'Source Data', stage_order: 1, input_count: base, output_count: base, status: 'Completed', duration: 5, validation_result: 'Passed' },
    { stage_id: `${pipelineId}-S2`, pipeline_id: pipelineId, stage_name: 'Data Ingestion', stage_order: 2, input_count: base, output_count: base - 10, status: 'Completed', duration: 12, validation_result: 'Passed' },
    { stage_id: `${pipelineId}-S3`, pipeline_id: pipelineId, stage_name: 'Schema Validation', stage_order: 3, input_count: base - 10, output_count: base - 15, status: 'Completed', duration: 8, validation_result: 'Passed with warnings' },
    { stage_id: `${pipelineId}-S4`, pipeline_id: pipelineId, stage_name: 'Data Cleaning', stage_order: 4, input_count: base - 15, output_count: base - 25, status: 'Completed', duration: 15, validation_result: 'Passed' },
    { stage_id: `${pipelineId}-S5`, pipeline_id: pipelineId, stage_name: 'Duplicate Detection', stage_order: 5, input_count: base - 25, output_count: base - 30, status: 'Completed', duration: 10, validation_result: 'Passed' },
    { stage_id: `${pipelineId}-S6`, pipeline_id: pipelineId, stage_name: 'Issue Classification', stage_order: 6, input_count: base - 30, output_count: base - 35, status: 'Completed', duration: 20, validation_result: 'Passed' },
    { stage_id: `${pipelineId}-S7`, pipeline_id: pipelineId, stage_name: 'Semantic Integration', stage_order: 7, input_count: base - 35, output_count: base - 40, status: 'Completed', duration: 18, validation_result: 'Passed' },
    { stage_id: `${pipelineId}-S8`, pipeline_id: pipelineId, stage_name: 'Analytics Dataset', stage_order: 8, input_count: base - 40, output_count: base - 45, status: 'Completed', duration: 7, validation_result: 'Passed' },
  ]
}

export function simulateExecution(pipeline: Pipeline): { execution: PipelineExecution; logs: LogEntry[]; validations: ValidationResult[] } {
  const seed = hash(pipeline.pipeline_id + Date.now())
  const inputCount = 900 + (seed % 400)
  const failedCount = seed % 7 === 0 ? 12 : 2
  const outputCount = inputCount - 45 - failedCount
  const now = new Date().toISOString()
  const execution: PipelineExecution = {
    execution_id: `EXEC-${pipeline.pipeline_id}-${Date.now()}`,
    pipeline_id: pipeline.pipeline_id,
    pipeline_name: pipeline.pipeline_name,
    started_at: now,
    completed_at: now,
    status: failedCount > 10 ? 'Failed' : 'Completed',
    input_count: inputCount,
    output_count: outputCount,
    failed_count: failedCount,
    duration: pipeline.average_duration,
  }
  const logs: LogEntry[] = [
    { log_id: `${execution.execution_id}-1`, execution_id: execution.execution_id, timestamp: now, level: 'INFO', stage: 'Pipeline', message: 'Pipeline execution started.' },
    { log_id: `${execution.execution_id}-2`, execution_id: execution.execution_id, timestamp: now, level: 'INFO', stage: 'Ingestion', message: 'Source dataset loaded.' },
    { log_id: `${execution.execution_id}-3`, execution_id: execution.execution_id, timestamp: now, level: 'INFO', stage: 'Validation', message: 'Schema validation completed.' },
    { log_id: `${execution.execution_id}-4`, execution_id: execution.execution_id, timestamp: now, level: 'WARNING', stage: 'Cleaning', message: 'Missing geographic coordinates detected.' },
    { log_id: `${execution.execution_id}-5`, execution_id: execution.execution_id, timestamp: now, level: 'INFO', stage: 'Duplicate Detection', message: 'Duplicate candidates identified.' },
    { log_id: `${execution.execution_id}-6`, execution_id: execution.execution_id, timestamp: now, level: 'INFO', stage: 'Classification', message: 'Issue classification completed.' },
    { log_id: `${execution.execution_id}-7`, execution_id: execution.execution_id, timestamp: now, level: 'INFO', stage: 'Integration', message: 'Semantic mapping completed.' },
    { log_id: `${execution.execution_id}-8`, execution_id: execution.execution_id, timestamp: now, level: 'INFO', stage: 'Pipeline', message: execution.status === 'Completed' ? 'Pipeline execution completed.' : 'Pipeline execution failed.' },
  ]
  const validations: ValidationResult[] = [
    { validation_id: `${execution.execution_id}-V1`, execution_id: execution.execution_id, record_id: 'REC-1001', validation_rule: 'Required fields', severity: 'medium', status: 'passed', message: 'Required fields present.' },
    { validation_id: `${execution.execution_id}-V2`, execution_id: execution.execution_id, record_id: 'REC-1002', validation_rule: 'Timestamp validity', severity: 'low', status: 'passed', message: 'Timestamp is valid.' },
    { validation_id: `${execution.execution_id}-V3`, execution_id: execution.execution_id, record_id: 'REC-1003', validation_rule: 'Geographic reference', severity: 'high', status: failedCount > 10 ? 'failed' : 'passed', message: failedCount > 10 ? 'Geographic reference is invalid.' : 'Geographic reference is valid.' },
  ]
  return { execution, logs, validations }
}

export const dataQualityMetrics: DataQualityMetric[] = [
  { metric_id: 'DQ-001', dataset_id: 'activity_records', metric_name: 'Overall Quality Score', metric_value: 92, calculation_method: 'valid_records / total_records * 100', measured_at: '2026-12-12T10:00:00' },
  { metric_id: 'DQ-002', dataset_id: 'activity_records', metric_name: 'Valid Records', metric_value: activityRecords.length - 18, calculation_method: 'records passing all validation rules', measured_at: '2026-12-12T10:00:00' },
  { metric_id: 'DQ-003', dataset_id: 'activity_records', metric_name: 'Invalid Records', metric_value: 18, calculation_method: 'records failing at least one validation rule', measured_at: '2026-12-12T10:00:00' },
  { metric_id: 'DQ-004', dataset_id: 'activity_records', metric_name: 'Duplicate Candidates', metric_value: 7, calculation_method: 'candidate pairs above similarity threshold', measured_at: '2026-12-12T10:00:00' },
  { metric_id: 'DQ-005', dataset_id: 'activity_records', metric_name: 'Missing Values', metric_value: 11, calculation_method: 'records with missing required values', measured_at: '2026-12-12T10:00:00' },
  { metric_id: 'DQ-006', dataset_id: 'activity_records', metric_name: 'Unmapped Records', metric_value: 5, calculation_method: 'records without a valid geographic reference', measured_at: '2026-12-12T10:00:00' },
]

export const transformationRows = [
  { stage: 'Raw records', input: activityRecords.length, output: activityRecords.length, excluded: 0, rule: 'Source ingestion', timestamp: '2026-12-12T08:00:00' },
  { stage: 'Validated records', input: activityRecords.length, output: activityRecords.length - 18, excluded: 18, rule: 'Required fields and valid timestamps', timestamp: '2026-12-12T08:05:00' },
  { stage: 'Cleaned records', input: activityRecords.length - 18, output: activityRecords.length - 24, excluded: 6, rule: 'Normalization and duplicate flagging', timestamp: '2026-12-12T08:10:00' },
  { stage: 'Mapped records', input: activityRecords.length - 24, output: activityRecords.length - 29, excluded: 5, rule: 'Geographic reference mapping', timestamp: '2026-12-12T08:15:00' },
  { stage: 'Enriched records', input: activityRecords.length - 29, output: activityRecords.length - 29, excluded: 0, rule: 'Issue and severity enrichment', timestamp: '2026-12-12T08:20:00' },
  { stage: 'Final analytical records', input: activityRecords.length - 29, output: activityRecords.length - 29, excluded: 0, rule: 'Semantic integration', timestamp: '2026-12-12T08:25:00' },
]

export const lineageNodes: DataLineageNode[] = [
  { node_id: 'LN-001', node_name: 'Data Sources', node_type: 'source', upstream: [], downstream: ['LN-002'], last_updated: '2026-12-12T10:00:00', quality_status: 'Healthy' },
  { node_id: 'LN-002', node_name: 'Raw Dataset', node_type: 'dataset', upstream: ['LN-001'], downstream: ['LN-003'], last_updated: '2026-12-12T08:00:00', quality_status: 'Warning' },
  { node_id: 'LN-003', node_name: 'Validated Dataset', node_type: 'dataset', upstream: ['LN-002'], downstream: ['LN-004'], last_updated: '2026-12-12T08:05:00', quality_status: 'Healthy' },
  { node_id: 'LN-004', node_name: 'Cleaned Dataset', node_type: 'dataset', upstream: ['LN-003'], downstream: ['LN-005'], last_updated: '2026-12-12T08:10:00', quality_status: 'Healthy' },
  { node_id: 'LN-005', node_name: 'Unified Semantic Dataset', node_type: 'dataset', upstream: ['LN-004'], downstream: ['LN-006'], last_updated: '2026-12-12T08:25:00', quality_status: 'Healthy' },
  { node_id: 'LN-006', node_name: 'Analytics Modules', node_type: 'module', upstream: ['LN-005'], downstream: ['LN-007'], last_updated: '2026-12-12T09:00:00', quality_status: 'Healthy' },
  { node_id: 'LN-007', node_name: 'Reports', node_type: 'module', upstream: ['LN-006'], downstream: [], last_updated: '2026-12-12T09:30:00', quality_status: 'Healthy' },
]