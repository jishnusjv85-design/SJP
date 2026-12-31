import {integer,sqliteTable,text,uniqueIndex} from "drizzle-orm/sqlite-core";
export const settings=sqliteTable("settings",{id:integer().primaryKey(),fee:integer().notNull()});
export const members=sqliteTable("members",{
 id:text().primaryKey(),owner:text().notNull(),name:text().notNull(),dob:text().notNull(),district:text().notNull(),phone:text().notNull(),guardian:text().notNull(),fee:integer().notNull(),created:text().notNull(),approved:text(),guardianVerified:text(),receipt:text().unique(),reviewer:text()
},t=>[uniqueIndex("member_once").on(t.owner,t.name,t.dob)]);
export const applications=sqliteTable("applications",{
 id:text().primaryKey(),member:text().notNull().references(()=>members.id),kind:text().notNull(),details:text().notNull(),created:text().notNull(),status:text().notNull()
},t=>[uniqueIndex("apply_once").on(t.member,t.kind)]);
