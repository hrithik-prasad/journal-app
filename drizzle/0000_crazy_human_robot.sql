CREATE TABLE `journal_pages` (
	`id` text PRIMARY KEY NOT NULL,
	`journal_id` text NOT NULL,
	`template_id` text NOT NULL,
	`order` integer NOT NULL,
	`customizations` text DEFAULT '{}' NOT NULL,
	FOREIGN KEY (`journal_id`) REFERENCES `journals`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `journals` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`collection_id` text NOT NULL,
	`trim_size` text NOT NULL,
	`page_count` integer DEFAULT 0 NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
