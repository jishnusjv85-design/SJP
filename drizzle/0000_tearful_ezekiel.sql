CREATE TABLE `applications` (
	`id` text PRIMARY KEY NOT NULL,
	`member` text NOT NULL,
	`kind` text NOT NULL,
	`details` text NOT NULL,
	`created` text NOT NULL,
	`status` text NOT NULL,
	FOREIGN KEY (`member`) REFERENCES `members`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `apply_once` ON `applications` (`member`,`kind`);--> statement-breakpoint
CREATE TABLE `members` (
	`id` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`name` text NOT NULL,
	`dob` text NOT NULL,
	`district` text NOT NULL,
	`phone` text NOT NULL,
	`guardian` text NOT NULL,
	`fee` integer NOT NULL,
	`created` text NOT NULL,
	`approved` text,
	`receipt` text,
	`reviewer` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `members_receipt_unique` ON `members` (`receipt`);--> statement-breakpoint
CREATE UNIQUE INDEX `member_once` ON `members` (`owner`,`name`,`dob`);--> statement-breakpoint
CREATE TABLE `settings` (
	`id` integer PRIMARY KEY NOT NULL,
	`fee` integer NOT NULL
);
