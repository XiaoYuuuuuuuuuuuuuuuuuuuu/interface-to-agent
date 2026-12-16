CREATE TABLE IF NOT EXISTS users(
 id BIGINT PRIMARY KEY, name VARCHAR(30) UNIQUE NOT NULL, passcode VARCHAR(30) NOT NULL);
CREATE TABLE IF NOT EXISTS ticket(
 id BIGINT AUTO_INCREMENT PRIMARY KEY, owner BIGINT NOT NULL,
 device VARCHAR(16) NOT NULL, state VARCHAR(16) NOT NULL,
 request_id VARCHAR(64) NOT NULL, UNIQUE(owner,request_id),
 FOREIGN KEY(owner) REFERENCES users(id), INDEX idx_owner_state(owner,state,id));
CREATE TABLE IF NOT EXISTS history(
 id BIGINT AUTO_INCREMENT PRIMARY KEY, ticket_id BIGINT NOT NULL,
 state VARCHAR(16) NOT NULL, FOREIGN KEY(ticket_id) REFERENCES ticket(id));
INSERT IGNORE INTO users VALUES(1,'A','demoA'),(2,'B','demoB'),(3,'C','demoC');
INSERT IGNORE INTO ticket(owner,device,state,request_id) VALUES
 (1,'E01','OPEN','seed1'),(1,'E01','CLOSED','seed2'),(1,'E02','CLOSED','seed3'),(2,'E01','OPEN','seed4');
