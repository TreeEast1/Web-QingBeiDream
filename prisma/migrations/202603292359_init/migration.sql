
> web-qingbeidream@0.1.0 db:sql
> prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "RoleKey" AS ENUM ('SUPER_ADMIN', 'REVIEW_ADMIN', 'RESEARCH_EDITOR', 'VIEWER');

-- CreateEnum
CREATE TYPE "ReviewStatus" AS ENUM ('PENDING', 'APPROVED', 'RETURNED');

-- CreateEnum
CREATE TYPE "SourceAccessStatus" AS ENUM ('UNKNOWN', 'ACCESSIBLE', 'BROKEN', 'RESTRICTED');

-- CreateEnum
CREATE TYPE "ChangeActionType" AS ENUM ('CREATE', 'UPDATE', 'DELETE', 'SUBMIT', 'REVIEW', 'BULK_UPDATE', 'IMPORT');

-- CreateTable
CREATE TABLE "roles" (
    "id" TEXT NOT NULL,
    "key" "RoleKey" NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "permissions" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role_id" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dictionary_categories" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "dictionary_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dictionary_items" (
    "id" TEXT NOT NULL,
    "category_id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "color" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "dictionary_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "schools" (
    "school_id" TEXT NOT NULL,
    "school_name" TEXT NOT NULL,
    "city" TEXT,
    "province" TEXT,
    "level" TEXT,
    "department" TEXT,
    "official_site" TEXT,
    "strong_base_site" TEXT,
    "contact_phone" TEXT,
    "contact_email" TEXT,
    "enrollment_start_year" INTEGER,
    "training_feature" TEXT,
    "has_book_system" BOOLEAN NOT NULL DEFAULT false,
    "has_mentor_system" BOOLEAN NOT NULL DEFAULT false,
    "has_benbo_link" BOOLEAN NOT NULL DEFAULT false,
    "note" TEXT,
    "created_by_id" TEXT,
    "updated_by_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "schools_pkey" PRIMARY KEY ("school_id")
);

-- CreateTable
CREATE TABLE "majors" (
    "id" TEXT NOT NULL,
    "school_id" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "major_group" TEXT,
    "major_name" TEXT NOT NULL,
    "subject_requirement" TEXT,
    "is_liberal_arts" BOOLEAN NOT NULL DEFAULT false,
    "is_science" BOOLEAN NOT NULL DEFAULT false,
    "training_feature" TEXT,
    "remarks" TEXT,
    "source_link" TEXT,
    "workflow_status" TEXT NOT NULL DEFAULT '草稿',
    "created_by_id" TEXT,
    "updated_by_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "majors_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "enrollment_plans" (
    "id" TEXT NOT NULL,
    "school_id" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "major_group" TEXT,
    "major_name" TEXT,
    "province" TEXT,
    "enrollment_count" INTEGER,
    "is_breakthrough" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "source_link" TEXT,
    "data_status" TEXT,
    "workflow_status" TEXT NOT NULL DEFAULT '草稿',
    "created_by_id" TEXT,
    "updated_by_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "enrollment_plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exam_arrangements" (
    "id" TEXT NOT NULL,
    "school_id" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "pre_or_post_score" TEXT,
    "registration_start_date" TIMESTAMP(3),
    "registration_end_date" TIMESTAMP(3),
    "confirmation_date" TIMESTAMP(3),
    "written_exam_date" TIMESTAMP(3),
    "interview_date" TIMESTAMP(3),
    "pe_test_date" TIMESTAMP(3),
    "result_date" TIMESTAMP(3),
    "exam_mode" TEXT,
    "days_after_gaokao" INTEGER,
    "notes" TEXT,
    "source_link" TEXT,
    "workflow_status" TEXT NOT NULL DEFAULT '草稿',
    "created_by_id" TEXT,
    "updated_by_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "exam_arrangements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exam_subjects" (
    "id" TEXT NOT NULL,
    "school_id" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "major_group" TEXT,
    "exam_stage" TEXT,
    "subject" TEXT NOT NULL,
    "content_scope" TEXT,
    "question_types" TEXT,
    "difficulty_level" TEXT,
    "source_type" TEXT,
    "source_link" TEXT,
    "workflow_status" TEXT NOT NULL DEFAULT '草稿',
    "created_by_id" TEXT,
    "updated_by_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "exam_subjects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "question_recalls" (
    "id" TEXT NOT NULL,
    "school_id" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "subject" TEXT NOT NULL,
    "question_type" TEXT,
    "recalled_question" TEXT NOT NULL,
    "answer" TEXT,
    "difficulty" TEXT,
    "source_type" TEXT,
    "credibility_note" TEXT,
    "source_link" TEXT,
    "workflow_status" TEXT NOT NULL DEFAULT '草稿',
    "created_by_id" TEXT,
    "updated_by_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "question_recalls_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "score_lines" (
    "id" TEXT NOT NULL,
    "school_id" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "province" TEXT,
    "major_group" TEXT,
    "line_type" TEXT NOT NULL,
    "score" DECIMAL(10,2),
    "score_description" TEXT,
    "source_link" TEXT,
    "data_status" TEXT,
    "workflow_status" TEXT NOT NULL DEFAULT '草稿',
    "created_by_id" TEXT,
    "updated_by_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "score_lines_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "policy_changes" (
    "id" TEXT NOT NULL,
    "school_id" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "changed_item" TEXT NOT NULL,
    "old_rule" TEXT,
    "new_rule" TEXT,
    "impact_analysis" TEXT,
    "source_link" TEXT,
    "workflow_status" TEXT NOT NULL DEFAULT '草稿',
    "created_by_id" TEXT,
    "updated_by_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "policy_changes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admission_process" (
    "id" TEXT NOT NULL,
    "school_id" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "registration_platform" TEXT,
    "need_personal_statement" BOOLEAN,
    "need_competition_award" BOOLEAN,
    "need_quality_archive" BOOLEAN,
    "entry_rule" TEXT,
    "admission_formula" TEXT,
    "gaokao_weight" TEXT,
    "exam_weight" TEXT,
    "has_single_subject_weight" BOOLEAN,
    "pe_test_required" BOOLEAN,
    "pe_test_scoring" TEXT,
    "source_link" TEXT,
    "workflow_status" TEXT NOT NULL DEFAULT '草稿',
    "created_by_id" TEXT,
    "updated_by_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "admission_process_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sources" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "source_type" TEXT NOT NULL,
    "reliability_level" TEXT NOT NULL,
    "publisher" TEXT,
    "publish_date" TIMESTAMP(3),
    "access_status" "SourceAccessStatus" NOT NULL DEFAULT 'UNKNOWN',
    "note" TEXT,
    "created_by" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sources_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "source_bindings" (
    "id" TEXT NOT NULL,
    "source_id" TEXT NOT NULL,
    "school_id" TEXT,
    "year" INTEGER,
    "module_type" TEXT NOT NULL,
    "record_id" TEXT NOT NULL,
    "note" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "source_bindings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "school_completeness" (
    "id" TEXT NOT NULL,
    "school_id" TEXT NOT NULL,
    "module_name" TEXT NOT NULL,
    "is_completed" BOOLEAN NOT NULL DEFAULT false,
    "missing_count" INTEGER NOT NULL DEFAULT 0,
    "missing_fields" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "note" TEXT,
    "checked_by" TEXT,
    "checked_at" TIMESTAMP(3),
    "year" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "school_completeness_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "school_tags" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "category" TEXT,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "school_tags_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "school_tag_relations" (
    "id" TEXT NOT NULL,
    "school_id" TEXT NOT NULL,
    "tag_id" TEXT NOT NULL,
    "note" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "school_tag_relations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "school_year_summary" (
    "id" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "school_id" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "changes_summary" TEXT,
    "risk_summary" TEXT,
    "advice_summary" TEXT,
    "created_by_id" TEXT,
    "updated_by_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "school_year_summary_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "change_logs" (
    "id" TEXT NOT NULL,
    "module_type" TEXT NOT NULL,
    "record_id" TEXT NOT NULL,
    "action_type" "ChangeActionType" NOT NULL,
    "before_data" JSONB,
    "after_data" JSONB,
    "operator_id" TEXT NOT NULL,
    "operator_name" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "change_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "review_records" (
    "id" TEXT NOT NULL,
    "module_type" TEXT NOT NULL,
    "record_id" TEXT NOT NULL,
    "review_status" "ReviewStatus" NOT NULL DEFAULT 'PENDING',
    "review_note" TEXT,
    "reviewer_id" TEXT,
    "reviewed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "review_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "products" (
    "id" TEXT NOT NULL,
    "product_name" TEXT NOT NULL,
    "academic_year" TEXT,
    "positioning" TEXT,
    "cover_image" TEXT,
    "target_audience" TEXT,
    "pricing_notes" TEXT,
    "status" TEXT NOT NULL DEFAULT '草稿',
    "note" TEXT,
    "created_by_id" TEXT,
    "updated_by_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_sections" (
    "id" TEXT NOT NULL,
    "product_id" TEXT NOT NULL,
    "section_key" TEXT NOT NULL,
    "section_name" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "content_type" TEXT NOT NULL DEFAULT 'markdown',
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "source_link" TEXT,
    "note" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "product_sections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "school_assignments" (
    "id" TEXT NOT NULL,
    "school_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "note" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "school_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "accounts" (
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "provider_account_id" TEXT NOT NULL,
    "refresh_token" TEXT,
    "access_token" TEXT,
    "expires_at" INTEGER,
    "token_type" TEXT,
    "scope" TEXT,
    "id_token" TEXT,
    "session_state" TEXT,

    CONSTRAINT "accounts_pkey" PRIMARY KEY ("provider","provider_account_id")
);

-- CreateTable
CREATE TABLE "sessions" (
    "session_token" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "expires" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sessions_pkey" PRIMARY KEY ("session_token")
);

-- CreateTable
CREATE TABLE "verification_tokens" (
    "identifier" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expires" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "verification_tokens_pkey" PRIMARY KEY ("identifier","token")
);

-- CreateIndex
CREATE UNIQUE INDEX "roles_key_key" ON "roles"("key");

-- CreateIndex
CREATE UNIQUE INDEX "roles_name_key" ON "roles"("name");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "dictionary_categories_key_key" ON "dictionary_categories"("key");

-- CreateIndex
CREATE UNIQUE INDEX "dictionary_categories_name_key" ON "dictionary_categories"("name");

-- CreateIndex
CREATE UNIQUE INDEX "dictionary_items_category_id_value_key" ON "dictionary_items"("category_id", "value");

-- CreateIndex
CREATE UNIQUE INDEX "schools_school_name_key" ON "schools"("school_name");

-- CreateIndex
CREATE INDEX "schools_province_idx" ON "schools"("province");

-- CreateIndex
CREATE INDEX "majors_school_id_year_idx" ON "majors"("school_id", "year");

-- CreateIndex
CREATE INDEX "enrollment_plans_school_id_year_province_idx" ON "enrollment_plans"("school_id", "year", "province");

-- CreateIndex
CREATE UNIQUE INDEX "exam_arrangements_school_id_year_key" ON "exam_arrangements"("school_id", "year");

-- CreateIndex
CREATE INDEX "exam_subjects_school_id_year_subject_idx" ON "exam_subjects"("school_id", "year", "subject");

-- CreateIndex
CREATE INDEX "question_recalls_school_id_year_subject_idx" ON "question_recalls"("school_id", "year", "subject");

-- CreateIndex
CREATE INDEX "score_lines_school_id_year_province_idx" ON "score_lines"("school_id", "year", "province");

-- CreateIndex
CREATE INDEX "policy_changes_school_id_year_idx" ON "policy_changes"("school_id", "year");

-- CreateIndex
CREATE UNIQUE INDEX "admission_process_school_id_year_key" ON "admission_process"("school_id", "year");

-- CreateIndex
CREATE UNIQUE INDEX "sources_url_key" ON "sources"("url");

-- CreateIndex
CREATE INDEX "sources_source_type_reliability_level_idx" ON "sources"("source_type", "reliability_level");

-- CreateIndex
CREATE INDEX "source_bindings_module_type_record_id_idx" ON "source_bindings"("module_type", "record_id");

-- CreateIndex
CREATE INDEX "school_completeness_school_id_module_name_year_idx" ON "school_completeness"("school_id", "module_name", "year");

-- CreateIndex
CREATE UNIQUE INDEX "school_tags_name_key" ON "school_tags"("name");

-- CreateIndex
CREATE UNIQUE INDEX "school_tags_slug_key" ON "school_tags"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "school_tag_relations_school_id_tag_id_key" ON "school_tag_relations"("school_id", "tag_id");

-- CreateIndex
CREATE UNIQUE INDEX "school_year_summary_school_id_year_key" ON "school_year_summary"("school_id", "year");

-- CreateIndex
CREATE INDEX "change_logs_module_type_record_id_idx" ON "change_logs"("module_type", "record_id");

-- CreateIndex
CREATE INDEX "review_records_module_type_record_id_idx" ON "review_records"("module_type", "record_id");

-- CreateIndex
CREATE UNIQUE INDEX "products_product_name_academic_year_key" ON "products"("product_name", "academic_year");

-- CreateIndex
CREATE UNIQUE INDEX "product_sections_product_id_section_key_key" ON "product_sections"("product_id", "section_key");

-- CreateIndex
CREATE UNIQUE INDEX "school_assignments_school_id_user_id_key" ON "school_assignments"("school_id", "user_id");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dictionary_items" ADD CONSTRAINT "dictionary_items_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "dictionary_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "majors" ADD CONSTRAINT "majors_school_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("school_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enrollment_plans" ADD CONSTRAINT "enrollment_plans_school_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("school_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_arrangements" ADD CONSTRAINT "exam_arrangements_school_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("school_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_subjects" ADD CONSTRAINT "exam_subjects_school_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("school_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "question_recalls" ADD CONSTRAINT "question_recalls_school_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("school_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "score_lines" ADD CONSTRAINT "score_lines_school_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("school_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "policy_changes" ADD CONSTRAINT "policy_changes_school_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("school_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admission_process" ADD CONSTRAINT "admission_process_school_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("school_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sources" ADD CONSTRAINT "sources_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "source_bindings" ADD CONSTRAINT "source_bindings_source_id_fkey" FOREIGN KEY ("source_id") REFERENCES "sources"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "source_bindings" ADD CONSTRAINT "source_bindings_school_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("school_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "school_completeness" ADD CONSTRAINT "school_completeness_school_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("school_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "school_completeness" ADD CONSTRAINT "school_completeness_checked_by_fkey" FOREIGN KEY ("checked_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "school_tag_relations" ADD CONSTRAINT "school_tag_relations_school_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("school_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "school_tag_relations" ADD CONSTRAINT "school_tag_relations_tag_id_fkey" FOREIGN KEY ("tag_id") REFERENCES "school_tags"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "school_year_summary" ADD CONSTRAINT "school_year_summary_school_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("school_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "change_logs" ADD CONSTRAINT "change_logs_operator_id_fkey" FOREIGN KEY ("operator_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review_records" ADD CONSTRAINT "review_records_reviewer_id_fkey" FOREIGN KEY ("reviewer_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_sections" ADD CONSTRAINT "product_sections_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "school_assignments" ADD CONSTRAINT "school_assignments_school_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("school_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "school_assignments" ADD CONSTRAINT "school_assignments_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

