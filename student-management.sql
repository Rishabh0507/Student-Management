-- MySQL dump 10.13  Distrib 8.0.36, for Linux (x86_64)
--
-- Host: localhost    Database: document_editor
-- ------------------------------------------------------
-- Server version	8.0.46-0ubuntu0.22.04.3

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `ActivityEvent`
--

DROP TABLE IF EXISTS `ActivityEvent`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ActivityEvent` (
  `id` int NOT NULL AUTO_INCREMENT,
  `studentId` int NOT NULL,
  `type` enum('LESSON_STARTED','LESSON_COMPLETED','STUDY_SESSION') COLLATE utf8mb4_unicode_ci NOT NULL,
  `duration` int NOT NULL DEFAULT '0',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `ActivityEvent_studentId_createdAt_idx` (`studentId`,`createdAt`),
  KEY `ActivityEvent_type_idx` (`type`),
  CONSTRAINT `ActivityEvent_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `User` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=24 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ActivityEvent`
--

LOCK TABLES `ActivityEvent` WRITE;
/*!40000 ALTER TABLE `ActivityEvent` DISABLE KEYS */;
INSERT INTO `ActivityEvent` VALUES (1,2,'LESSON_COMPLETED',38,'2026-08-23 10:50:00.000'),(2,3,'LESSON_COMPLETED',45,'2026-08-23 13:35:00.000'),(3,2,'LESSON_COMPLETED',42,'2026-08-24 11:40:00.000'),(4,4,'LESSON_COMPLETED',34,'2026-08-24 11:20:00.000'),(5,3,'LESSON_COMPLETED',50,'2026-08-25 13:50:00.000'),(6,2,'LESSON_COMPLETED',47,'2026-08-25 12:35:00.000'),(7,2,'LESSON_COMPLETED',52,'2026-08-26 11:10:00.000'),(8,3,'LESSON_COMPLETED',36,'2026-08-26 13:15:00.000'),(9,4,'LESSON_COMPLETED',32,'2026-08-27 11:30:00.000'),(10,2,'LESSON_COMPLETED',31,'2026-08-27 12:05:00.000'),(11,3,'LESSON_STARTED',0,'2026-08-27 13:40:00.000'),(12,2,'LESSON_COMPLETED',44,'2026-08-28 12:45:00.000'),(13,4,'LESSON_STARTED',0,'2026-08-28 10:55:00.000'),(14,4,'STUDY_SESSION',23,'2026-08-28 11:25:00.000'),(15,2,'STUDY_SESSION',24,'2026-08-28 13:30:00.000'),(16,3,'STUDY_SESSION',29,'2026-08-28 14:00:00.000'),(17,2,'LESSON_STARTED',0,'2026-08-29 10:15:00.000'),(18,2,'STUDY_SESSION',19,'2026-08-29 10:40:00.000'),(19,4,'STUDY_SESSION',14,'2026-08-29 12:00:00.000'),(20,3,'STUDY_SESSION',18,'2026-08-29 12:30:00.000'),(21,4,'STUDY_SESSION',11,'2026-08-29 12:55:00.000'),(22,2,'STUDY_SESSION',45,'2026-08-29 06:45:41.192'),(23,2,'STUDY_SESSION',45,'2026-08-29 07:00:00.253');
/*!40000 ALTER TABLE `ActivityEvent` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Course`
--

DROP TABLE IF EXISTS `Course`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Course` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Course`
--

LOCK TABLES `Course` WRITE;
/*!40000 ALTER TABLE `Course` DISABLE KEYS */;
INSERT INTO `Course` VALUES (1,'Foundations of Algebra','Variables, expressions, equations, graphs, and word problems.','2026-08-29 05:19:41.001'),(2,'Data Literacy','Collect, summarize, visualize, and interpret real-world data.','2026-08-29 05:19:41.010'),(3,'Academic Writing','Build clear claims, use evidence, revise, and reflect on learning.','2026-08-29 05:19:41.019');
/*!40000 ALTER TABLE `Course` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Lesson`
--

DROP TABLE IF EXISTS `Lesson`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Lesson` (
  `id` int NOT NULL AUTO_INCREMENT,
  `courseId` int NOT NULL,
  `title` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `Lesson_courseId_idx` (`courseId`),
  CONSTRAINT `Lesson_courseId_fkey` FOREIGN KEY (`courseId`) REFERENCES `Course` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Lesson`
--

LOCK TABLES `Lesson` WRITE;
/*!40000 ALTER TABLE `Lesson` DISABLE KEYS */;
INSERT INTO `Lesson` VALUES (1,1,'Understanding Variables','2026-08-29 05:19:41.027'),(2,1,'Writing Expressions','2026-08-29 05:19:41.038'),(3,1,'Solving One-Step Equations','2026-08-29 05:19:41.048'),(4,1,'Graphing Linear Relationships','2026-08-29 05:19:41.058'),(5,1,'Algebra Word Problems','2026-08-29 05:19:41.066'),(6,2,'Collecting Reliable Data','2026-08-29 05:19:41.076'),(7,2,'Choosing the Right Chart','2026-08-29 05:19:41.084'),(8,2,'Mean, Median, and Mode','2026-08-29 05:19:41.093'),(9,2,'Spotting Trends','2026-08-29 05:19:41.103'),(10,2,'Reading a Dashboard','2026-08-29 05:19:41.110'),(11,3,'Making a Strong Claim','2026-08-29 05:19:41.118'),(12,3,'Using Evidence','2026-08-29 05:19:41.125'),(13,3,'Revision Strategies','2026-08-29 05:19:41.134'),(14,3,'Learning Reflection','2026-08-29 05:19:41.142');
/*!40000 ALTER TABLE `Lesson` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Progress`
--

DROP TABLE IF EXISTS `Progress`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Progress` (
  `id` int NOT NULL AUTO_INCREMENT,
  `studentId` int NOT NULL,
  `lessonId` int NOT NULL,
  `completed` tinyint(1) NOT NULL DEFAULT '0',
  `timeSpent` int NOT NULL DEFAULT '0',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `Progress_studentId_lessonId_key` (`studentId`,`lessonId`),
  KEY `Progress_studentId_idx` (`studentId`),
  KEY `Progress_lessonId_idx` (`lessonId`),
  KEY `Progress_studentId_completed_idx` (`studentId`,`completed`),
  CONSTRAINT `Progress_lessonId_fkey` FOREIGN KEY (`lessonId`) REFERENCES `Lesson` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `Progress_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `User` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Progress`
--

LOCK TABLES `Progress` WRITE;
/*!40000 ALTER TABLE `Progress` DISABLE KEYS */;
INSERT INTO `Progress` VALUES (1,2,1,1,38,'2026-08-23 10:50:00.000'),(2,2,2,1,42,'2026-08-24 11:40:00.000'),(3,2,3,1,47,'2026-08-25 12:35:00.000'),(4,2,4,1,52,'2026-08-26 11:10:00.000'),(5,2,5,0,24,'2026-08-28 13:30:00.000'),(6,2,6,1,31,'2026-08-27 12:05:00.000'),(7,2,7,1,44,'2026-08-28 12:45:00.000'),(8,2,8,0,19,'2026-08-29 10:40:00.000'),(9,3,1,1,45,'2026-08-23 13:35:00.000'),(10,3,2,1,50,'2026-08-25 13:50:00.000'),(11,3,3,0,29,'2026-08-28 14:00:00.000'),(12,3,6,1,36,'2026-08-26 13:15:00.000'),(13,3,7,0,21,'2026-08-27 13:40:00.000'),(14,3,11,0,18,'2026-08-29 12:30:00.000'),(15,4,1,1,34,'2026-08-24 11:20:00.000'),(16,4,2,0,23,'2026-08-28 11:25:00.000'),(17,4,6,0,16,'2026-08-29 10:00:00.000'),(18,4,11,1,32,'2026-08-27 11:30:00.000'),(19,4,12,0,14,'2026-08-29 12:00:00.000');
/*!40000 ALTER TABLE `Progress` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `User`
--

DROP TABLE IF EXISTS `User`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `User` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `passwordHash` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` enum('STUDENT','MENTOR') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'STUDENT',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `User_email_key` (`email`),
  KEY `User_role_idx` (`role`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `User`
--

LOCK TABLES `User` WRITE;
/*!40000 ALTER TABLE `User` DISABLE KEYS */;
INSERT INTO `User` VALUES (1,'Jordan Lee','mentor@example.com','$2b$12$s9905jE1F.jjuCopP/ej6ujON.UIDkioANuGXZWPoxyxmTBob.JfC','MENTOR','2026-08-29 05:19:40.962'),(2,'Maya Patel','maya.patel@example.com','$2b$12$s9905jE1F.jjuCopP/ej6ujON.UIDkioANuGXZWPoxyxmTBob.JfC','STUDENT','2026-08-29 05:19:40.980'),(3,'Liam Chen','liam.chen@example.com','$2b$12$s9905jE1F.jjuCopP/ej6ujON.UIDkioANuGXZWPoxyxmTBob.JfC','STUDENT','2026-08-29 05:19:40.987'),(4,'Ava Robinson','ava.robinson@example.com','$2b$12$s9905jE1F.jjuCopP/ej6ujON.UIDkioANuGXZWPoxyxmTBob.JfC','STUDENT','2026-08-29 05:19:40.993');
/*!40000 ALTER TABLE `User` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `_prisma_migrations`
--

DROP TABLE IF EXISTS `_prisma_migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `_prisma_migrations` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `checksum` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `finished_at` datetime(3) DEFAULT NULL,
  `migration_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `logs` text COLLATE utf8mb4_unicode_ci,
  `rolled_back_at` datetime(3) DEFAULT NULL,
  `started_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `applied_steps_count` int unsigned NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `_prisma_migrations`
--

LOCK TABLES `_prisma_migrations` WRITE;
/*!40000 ALTER TABLE `_prisma_migrations` DISABLE KEYS */;
INSERT INTO `_prisma_migrations` VALUES ('11b629bf-7be5-47ff-a742-7bf50b8e938e','e5bca89a965996f07098e4632f7aa83e0e491c200cb1f5ae0d389cd49f87a5a2','2026-08-29 05:19:15.509','20260820052000_add_user_password_hash',NULL,NULL,'2026-08-29 05:19:15.391',1),('39a5b423-3389-449d-88fc-2d3461ddb199','3ac10cbea2e1dd3a3ca5ce435ed136058af063ddbb48836f08da8c8309231442','2026-08-29 05:19:15.382','20260820050000_init_document_editor_mysql',NULL,NULL,'2026-08-29 05:19:14.851',1),('645e7d3f-c5f1-4f05-843c-785a5e284aa4','b7fedc62f38cff270c32a8f47d404ce49060938d6916e3fb9788e5dc1a4a1a7b','2026-08-29 05:19:17.355','20260829054800_simplify_student_dashboard',NULL,NULL,'2026-08-29 05:19:16.472',1),('85a98bd7-653d-4d99-b5e5-d0125334476b','2b087a7e4405a68c31c4d04806e0af5fceaba8ef2ba850440a2ff48d40194742','2026-08-29 05:19:16.468','20260829050252_progressive_student_dashboard',NULL,NULL,'2026-08-29 05:19:15.514',1);
/*!40000 ALTER TABLE `_prisma_migrations` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-08-29 12:39:05
