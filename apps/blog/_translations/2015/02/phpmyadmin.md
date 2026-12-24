---
title: phpMyAdmin
description: "phpMyAdmin is a free open-source program, written in PHP, that helps you work with MySQL through a web interface without using complicated MySQL commands."
---

phpMyAdmin is a free open-source program, written in PHP, that helps you work with MySQL through a web interface without using complicated MySQL commands.

![](https://1.bp.blogspot.com/-RIl_Pz6Y1Fo/VODDEddfGiI/AAAAAAAACHw/wibuZ6SUfAQ/s1600/Screenshot%2Bfrom%2B2015-02-15%2B22%3A59%3A44.png)

The phpMyAdmin interface looks like the picture above. In it:

- Left column: the list of databases currently in MySQL (`information_schema` is MySQL's default database)
- Right column: information about the web server.
- Databases tab: information about the database you have selected
- SQL tab: a box for SQL statements so you can work with MySQL more deeply.
- Status tab: the current operating status of the MySQL server.
- Export/Import tab: import and export tables of the database.
- Setting tab: tweak phpMyAdmin's configuration.
- Variables tab: MySQL variables
- Charsets tab: information about charsets in MySQL
- Engines tab: information about engines in MySQL

## Creating a database in phpMyAdmin

- Go to Databases, type the database name you want, and press Create. You should choose "Collation = utf8_general_ci" so the database can store Vietnamese.
- After you create the database, you will see it in the left column.

## Creating a table in the database

- Select the database in the left column, then click New under the database name to create a table.
- Fill in the column names, data types, primary keys, foreign keys, and the rest.
