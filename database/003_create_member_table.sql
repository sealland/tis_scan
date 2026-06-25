-- Co-inspector members (run on InspectorApp DB)
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'tbl_qr_inspection_member')
BEGIN
    CREATE TABLE dbo.tbl_qr_inspection_member (
        member_id BIGINT IDENTITY(1,1) PRIMARY KEY,
        inspection_id BIGINT NOT NULL,
        emp_code VARCHAR(30) NOT NULL,
        member_role VARCHAR(20) NOT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),

        CONSTRAINT FK_qr_inspection_member_header
            FOREIGN KEY (inspection_id)
            REFERENCES dbo.tbl_qr_inspection_header(inspection_id),

        CONSTRAINT UQ_qr_inspection_member_emp
            UNIQUE (inspection_id, emp_code)
    );
END
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_qr_inspection_member_inspection')
    CREATE INDEX IX_qr_inspection_member_inspection
    ON dbo.tbl_qr_inspection_member(inspection_id);
GO
