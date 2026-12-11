# BookVerse — Discover Books. Share Ideas. Build Communities.

A complete **Java 17 · JavaFX · FXML · JDBC · MySQL · Maven** Book Club Community Management Platform built with a clean layered **MVC Architecture** and a from-scratch **Custom Singly Linked List** (`DiscussionLinkedList.java`).

---

## 1. Prerequisites
- **Java Development Kit (JDK) 17** or newer
- **Apache Maven 3.8+**
- **MySQL Server 8.0+**

---

## 2. MySQL Database Setup
1. Start your local MySQL server.
2. Execute the schema and seed script:
   ```bash
   mysql -u root -p < database/schema.sql
   ```
   This creates `bookverse_db` with all 7 relational tables (`members`, `books`, `meetings`, `meeting_members`, `discussions`, `discussion_replies`, `reading_activity`), foreign keys, unique constraints, indexes, and sample community records.

3. Configure database credentials via environment variables (or edit defaults in `src/main/java/com/bookverse/database/DBConnection.java`):
   ```bash
   export BOOKVERSE_DB_URL="jdbc:mysql://localhost:3306/bookverse_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
   export BOOKVERSE_DB_USER="root"
   export BOOKVERSE_DB_PASSWORD="your_mysql_password"
   ```

---

## 3. Sample Administrator & Member Credentials
All seeded accounts use **BCrypt (cost 12)** password hashes:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Administrator** | `admin@bookverse.club` | `BookVerse2026!` |
| **Member** | `julian@bookverse.club` | `BookVerse2026!` |
| **Member** | `clara@bookverse.club` | `BookVerse2026!` |

---

## 4. Build & Run Instructions
From the `/BookVerse` directory:

```bash
# Run unit tests (verifies DiscussionLinkedList operations)
mvn test

# Launch the JavaFX Desktop Application
mvn clean javafx:run
```

---

## 5. Architecture Overview

### Layered MVC Architecture
- **Model (`com.bookverse.model`)**: Pure domain POJOs (`Member`, `Book`, `Meeting`, `Discussion`, `DiscussionReply`, `ReadingActivity`).
- **View (`src/main/resources/fxml` & `css/bookverse.css`)**: Declarative FXML layouts styled with the dark editorial design system (`#0D1117`, `#151C26`, `#1B2532`, `#E7A65B`, `#91B7A4`).
- **Controller (`com.bookverse.controller`)**: Thin JavaFX event handlers delegating business logic to Services (no SQL in controllers).
- **Service (`com.bookverse.service`)**: Validation, duplicate checks, BCrypt hashing, CSV export, and linked-list synchronization.
- **DAO (`com.bookverse.dao`)**: Parameterized JDBC `PreparedStatement` queries and multi-step transactions (`conn.setAutoCommit(false)`).

### Custom Singly Linked List (`DiscussionLinkedList.java`)
Located at `src/main/java/com/bookverse/datastructures/DiscussionLinkedList.java`, implemented from scratch using an explicit `Node` class (`Discussion data`, `Node next`) with `head` and `tail` pointers:
1. `insertAtBeginning(Discussion)` — O(1) insertion at `head` for new pinned discussions.
2. `insertAtEnd(Discussion)` — O(1) append at `tail` when hydrating MySQL `ResultSet` records.
3. `deleteDiscussion(int discussionId)` — O(n) pointer relinking synchronized with `DiscussionDAO.delete()`.
4. `searchDiscussion(String keyword)` — O(n) traversal returning a filtered `DiscussionLinkedList`.
5. `displayDiscussions()` — Head-to-tail traversal producing a visual chain summary and driving UI rendering via `forEachNode()`.
