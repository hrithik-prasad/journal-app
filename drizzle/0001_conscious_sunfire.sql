ALTER TABLE `journals` ADD `slug` text NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `journals_slug_unique` ON `journals` (`slug`);