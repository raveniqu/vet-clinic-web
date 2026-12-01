import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "#/client/shared/shadcn/components/ui/table";

const MOCK_WEIGHT_RECORD_DATA = [
  { weightId: 6, weightValue: 29.4, unit: "กก.", measuredAt: "30/11/2569", measuredBy: "นพ. สมศักดิ์ มักแมวมาก" },
  { weightId: 5, weightValue: 28.7, unit: "กก.", measuredAt: "16/11/2569", measuredBy: "นพ. สมศักดิ์ มักแมวมาก" },
  { weightId: 4, weightValue: 29.2, unit: "กก.", measuredAt: "02/11/2569", measuredBy: "นพ. สมศักดิ์ มักแมวมาก" },
  { weightId: 3, weightValue: 27.6, unit: "กก.", measuredAt: "19/10/2569", measuredBy: "นพ. สมศักดิ์ มักแมวมาก" },
  { weightId: 2, weightValue: 28.2, unit: "กก.", measuredAt: "05/10/2569", measuredBy: "นพ. สมศักดิ์ มักแมวมาก" },
  { weightId: 1, weightValue: 28.8, unit: "กก.", measuredAt: "21/09/2569", measuredBy: "นพ. สมศักดิ์ มักแมวมาก" },
]

export function PetWeightRecordTable() {
	return (
    <div className="**:data-[slot=table-container]:max-h-60 **:data-[slot=table-container]:overflow-y-auto">
      <Table>
        <TableHeader className="**:data-[slot=table-head]:sticky **:data-[slot=table-head]:top-0 **:data-[slot=table-head]:z-10 **:data-[slot=table-head]:bg-background **:data-[slot=table-head]:shadow-[inset_0_-1px_0_var(--border)]">
          <TableRow>
            <TableHead>วันที่ชั่ง</TableHead>
            <TableHead>น้ำหนักตัว</TableHead>
            <TableHead>ผู้บันทึก</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {MOCK_WEIGHT_RECORD_DATA.length !== 0 ? (
            MOCK_WEIGHT_RECORD_DATA.map(item => (
              <TableRow key={item.weightId}>
                <TableCell>{item.measuredAt}</TableCell>
                <TableCell>{item.weightValue} {item.unit}</TableCell>
                <TableCell>{item.measuredBy}</TableCell>
              </TableRow>
            ))
          ): null}
        </TableBody>
      </Table>
    </div>
	)
}