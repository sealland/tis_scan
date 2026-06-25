IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_qr_inspection_header_date')
    CREATE INDEX IX_qr_inspection_header_date
    ON dbo.tbl_qr_inspection_header(inspection_date);
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_qr_inspection_header_inspector')
    CREATE INDEX IX_qr_inspection_header_inspector
    ON dbo.tbl_qr_inspection_header(inspector_code, status);
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_qr_inspection_detail_inspection')
    CREATE INDEX IX_qr_inspection_detail_inspection
    ON dbo.tbl_qr_inspection_detail(inspection_id);
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_qr_inspection_detail_result')
    CREATE INDEX IX_qr_inspection_detail_result
    ON dbo.tbl_qr_inspection_detail(scan_result);
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_qr_inspection_detail_scan_datetime')
    CREATE INDEX IX_qr_inspection_detail_scan_datetime
    ON dbo.tbl_qr_inspection_detail(scan_datetime);
GO
