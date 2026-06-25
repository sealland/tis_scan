-- QR Tag Inspection System - Phase 1
-- Run on APP_DB (not HR_DB)

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'tbl_qr_inspection_header')
BEGIN
    CREATE TABLE dbo.tbl_qr_inspection_header (
        inspection_id BIGINT IDENTITY(1,1) PRIMARY KEY,
        inspection_no VARCHAR(30) NOT NULL UNIQUE,
        inspection_date DATE NOT NULL,
        plant NVARCHAR(100) NULL,
        warehouse NVARCHAR(100) NULL,
        location NVARCHAR(100) NULL,
        zone NVARCHAR(100) NULL,
        shift_code NVARCHAR(20) NULL,
        inspector_code VARCHAR(30) NOT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'IN_PROGRESS',
        start_datetime DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        end_datetime DATETIME2 NULL,
        remark NVARCHAR(500) NULL,
        created_by VARCHAR(30) NOT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_by VARCHAR(30) NULL,
        updated_at DATETIME2 NULL
    );
END
GO

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'tbl_qr_inspection_detail')
BEGIN
    CREATE TABLE dbo.tbl_qr_inspection_detail (
        detail_id BIGINT IDENTITY(1,1) PRIMARY KEY,
        inspection_id BIGINT NOT NULL,
        qr_raw_value NVARCHAR(2000) NULL,
        qr_protocol VARCHAR(20) NULL,
        qr_hostname VARCHAR(255) NULL,
        scan_result VARCHAR(10) NOT NULL,
        failure_reason_code VARCHAR(50) NULL,
        failure_reason_text NVARCHAR(500) NULL,
        scan_datetime DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        scan_duration_ms INT NULL,
        attempt_count INT NOT NULL DEFAULT 1,
        image_path NVARCHAR(1000) NULL,
        remark NVARCHAR(1000) NULL,
        device_info NVARCHAR(500) NULL,
        is_duplicate BIT NOT NULL DEFAULT 0,
        duplicate_of_detail_id BIGINT NULL,
        created_by VARCHAR(30) NOT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),

        CONSTRAINT FK_qr_inspection_detail_header
            FOREIGN KEY (inspection_id)
            REFERENCES dbo.tbl_qr_inspection_header(inspection_id),

        CONSTRAINT FK_qr_inspection_detail_duplicate
            FOREIGN KEY (duplicate_of_detail_id)
            REFERENCES dbo.tbl_qr_inspection_detail(detail_id)
    );
END
GO

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'tbl_qr_inspection_seq')
BEGIN
    CREATE TABLE dbo.tbl_qr_inspection_seq (
        seq_date DATE NOT NULL PRIMARY KEY,
        last_seq INT NOT NULL DEFAULT 0
    );
END
GO
