-- ═══════════════════════════════════════════════════════════════
--  LibraTrack — Oracle SQL Schema
--  Run as: libratrack user after granting privileges
-- ═══════════════════════════════════════════════════════════════

-- SEQUENCES
CREATE SEQUENCE user_seq         START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE book_seq         START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE transaction_seq  START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE reservation_seq  START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE fine_payment_seq START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;

-- USERS
CREATE TABLE users (
    user_id        NUMBER PRIMARY KEY,
    name           VARCHAR2(120)  NOT NULL,
    email          VARCHAR2(200)  NOT NULL UNIQUE,
    password_hash  VARCHAR2(255)  NOT NULL,
    role           VARCHAR2(20)   DEFAULT 'MEMBER' NOT NULL
                   CHECK (role IN ('ADMIN','LIBRARIAN','MEMBER')),
    phone          VARCHAR2(20),
    department     VARCHAR2(100),
    is_active      NUMBER(1)      DEFAULT 1,
    created_at     TIMESTAMP      DEFAULT SYSTIMESTAMP,
    updated_at     TIMESTAMP      DEFAULT SYSTIMESTAMP
);

CREATE OR REPLACE TRIGGER users_bi
  BEFORE INSERT ON users FOR EACH ROW
BEGIN
  IF :NEW.user_id IS NULL THEN :NEW.user_id := user_seq.NEXTVAL; END IF;
  :NEW.created_at := SYSTIMESTAMP; :NEW.updated_at := SYSTIMESTAMP;
END;
/
CREATE OR REPLACE TRIGGER users_bu
  BEFORE UPDATE ON users FOR EACH ROW
BEGIN :NEW.updated_at := SYSTIMESTAMP; END;
/

-- BOOKS
CREATE TABLE books (
    book_id          NUMBER PRIMARY KEY,
    title            VARCHAR2(300) NOT NULL,
    author           VARCHAR2(200) NOT NULL,
    isbn             VARCHAR2(20)  UNIQUE,
    category         VARCHAR2(100),
    publisher        VARCHAR2(200),
    publish_year     NUMBER(4),
    total_copies     NUMBER        DEFAULT 1  NOT NULL,
    available_copies NUMBER        DEFAULT 1  NOT NULL,
    is_digital       NUMBER(1)     DEFAULT 0,
    ebook_url        VARCHAR2(500),
    download_count   NUMBER        DEFAULT 0,
    description      CLOB,
    cover_image_url  VARCHAR2(500),
    created_at       TIMESTAMP     DEFAULT SYSTIMESTAMP,
    updated_at       TIMESTAMP     DEFAULT SYSTIMESTAMP,
    CONSTRAINT chk_copies CHECK (available_copies BETWEEN 0 AND total_copies)
);

CREATE OR REPLACE TRIGGER books_bi
  BEFORE INSERT ON books FOR EACH ROW
BEGIN
  IF :NEW.book_id IS NULL THEN :NEW.book_id := book_seq.NEXTVAL; END IF;
  :NEW.created_at := SYSTIMESTAMP; :NEW.updated_at := SYSTIMESTAMP;
END;
/
CREATE OR REPLACE TRIGGER books_bu
  BEFORE UPDATE ON books FOR EACH ROW
BEGIN :NEW.updated_at := SYSTIMESTAMP; END;
/

-- TRANSACTIONS
CREATE TABLE transactions (
    transaction_id  NUMBER PRIMARY KEY,
    user_id         NUMBER NOT NULL REFERENCES users(user_id),
    book_id         NUMBER NOT NULL REFERENCES books(book_id),
    issued_by       NUMBER REFERENCES users(user_id),
    issue_date      DATE   NOT NULL,
    due_date        DATE   NOT NULL,
    return_date     DATE,
    status          VARCHAR2(20) DEFAULT 'ISSUED'
                    CHECK (status IN ('ISSUED','RETURNED','OVERDUE','LOST')),
    fine_amount     NUMBER(8,2)  DEFAULT 0,
    fine_paid       NUMBER(1)    DEFAULT 0,
    remarks         VARCHAR2(500),
    created_at      TIMESTAMP    DEFAULT SYSTIMESTAMP,
    updated_at      TIMESTAMP    DEFAULT SYSTIMESTAMP
);

CREATE OR REPLACE TRIGGER transactions_bi
  BEFORE INSERT ON transactions FOR EACH ROW
BEGIN
  IF :NEW.transaction_id IS NULL THEN :NEW.transaction_id := transaction_seq.NEXTVAL; END IF;
  :NEW.created_at := SYSTIMESTAMP; :NEW.updated_at := SYSTIMESTAMP;
END;
/
CREATE OR REPLACE TRIGGER transactions_bu
  BEFORE UPDATE ON transactions FOR EACH ROW
BEGIN :NEW.updated_at := SYSTIMESTAMP; END;
/

-- RESERVATIONS
CREATE TABLE reservations (
    reservation_id  NUMBER PRIMARY KEY,
    user_id         NUMBER NOT NULL REFERENCES users(user_id),
    book_id         NUMBER NOT NULL REFERENCES books(book_id),
    reserved_at     TIMESTAMP DEFAULT SYSTIMESTAMP,
    notified_at     TIMESTAMP,
    expires_at      TIMESTAMP,
    status          VARCHAR2(20) DEFAULT 'PENDING'
                    CHECK (status IN ('PENDING','NOTIFIED','FULFILLED','CANCELLED','EXPIRED')),
    queue_position  NUMBER NOT NULL
);

CREATE OR REPLACE TRIGGER reservations_bi
  BEFORE INSERT ON reservations FOR EACH ROW
BEGIN
  IF :NEW.reservation_id IS NULL THEN :NEW.reservation_id := reservation_seq.NEXTVAL; END IF;
  IF :NEW.queue_position IS NULL THEN
    SELECT NVL(MAX(queue_position), 0) + 1 INTO :NEW.queue_position
    FROM reservations WHERE book_id = :NEW.book_id AND status = 'PENDING';
  END IF;
END;
/

-- FINE PAYMENTS
CREATE TABLE fine_payments (
    payment_id      NUMBER PRIMARY KEY,
    transaction_id  NUMBER NOT NULL REFERENCES transactions(transaction_id),
    user_id         NUMBER NOT NULL REFERENCES users(user_id),
    amount_paid     NUMBER(8,2) NOT NULL,
    payment_mode    VARCHAR2(30) DEFAULT 'CASH'
                    CHECK (payment_mode IN ('CASH','UPI','CARD','WAIVED')),
    paid_at         TIMESTAMP DEFAULT SYSTIMESTAMP,
    processed_by    NUMBER REFERENCES users(user_id),
    remarks         VARCHAR2(300)
);

CREATE OR REPLACE TRIGGER fine_payments_bi
  BEFORE INSERT ON fine_payments FOR EACH ROW
BEGIN
  IF :NEW.payment_id IS NULL THEN :NEW.payment_id := fine_payment_seq.NEXTVAL; END IF;
END;
/

-- INDEXES
CREATE INDEX idx_books_title    ON books(UPPER(title));
CREATE INDEX idx_books_author   ON books(UPPER(author));
CREATE INDEX idx_books_isbn     ON books(isbn);
CREATE INDEX idx_books_category ON books(category);
CREATE INDEX idx_txn_user       ON transactions(user_id);
CREATE INDEX idx_txn_book       ON transactions(book_id);
CREATE INDEX idx_txn_status     ON transactions(status);
CREATE INDEX idx_txn_due        ON transactions(due_date);
CREATE INDEX idx_res_user_book  ON reservations(user_id, book_id);
CREATE INDEX idx_res_status     ON reservations(status);

-- DEFAULT ADMIN SEED (password: Admin@123)
INSERT INTO users (name, email, password_hash, role, department)
VALUES ('Admin User', 'admin@libratrack.com',
        '$2a$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.',
        'ADMIN', 'Library');
COMMIT;

