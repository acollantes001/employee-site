import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface EmployeeRecord {
  id: number;
  employeeId: string;
  fullName: string;
  salary: string;
  address: string;
  phone: string;
  email: string;
}

@Component({
  selector: 'app-employee',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './employee.html',
  styleUrl: './employee.scss',
})

export class Employee implements OnInit {
  private cdr = inject(ChangeDetectorRef);

  http = inject(HttpClient);

  ngOnInit() {
    this.getEmployeeRecords();
  }

  employeeRecords: EmployeeRecord[] = [];

  getEmployeeRecords() {
    this.http.get<EmployeeRecord[]>('https://localhost:7213/api/Employees').subscribe({
      next: (result: any) => {
        this.employeeRecords = result;
        try { this.cdr.detectChanges(); } catch (e) { console.warn('cdr.detectChanges failed', e); }
      },
      error: (err) => {
        console.error('Error fetching employee records:', err);
      }
    });
  }

  formTitle: string = 'Add Employee';

  currentEmployee: EmployeeRecord = this.createEmptyEmployeeRecord();

  createEmptyEmployeeRecord(): EmployeeRecord {
    return {
      id: 0,
      employeeId: '',
      fullName: '',
      salary: '',
      address: '',
      phone: '',
      email: ''
    };
  }

  onSubmit() {
    const baseUrl = 'https://localhost:7213/api/Employees';
    if (this.currentEmployee.id && this.currentEmployee.id !== 0) {
      // Update existing employee via PUT
      const url = `${baseUrl}/${this.currentEmployee.id}`;
      this.http.put<void>(url, this.currentEmployee, { observe: 'response' }).subscribe({
        next: (resp: any) => {
          if (resp && resp.status === 204) {
            console.log('Employee updated successfully');
          } else {
            console.log('Employee update response:', resp);
          }
          this.getEmployeeRecords();
          this.resetForm();
        },
        error: (err) => {
          console.error('Error updating employee:', err);
        }
      });
    } else {
      // Create new employee via POST
      this.http.post<EmployeeRecord>(baseUrl, this.currentEmployee).subscribe({
        next: (result: any) => {
          console.log('Employee added successfully:', result);
          this.getEmployeeRecords(); // Refresh the employee records after adding a new one
          this.resetForm();
        },
        error: (err) => {
          console.error('Error adding employee:', err);
        }
      });
    }
  }

  editEmployee(id: number) {
    const employee = this.employeeRecords.find(e => e.id === id);
    if (!employee) return;
    this.formTitle = 'Edit Employee';
    this.currentEmployee = { ...employee };
  }

  deleteEmployee(id: number) {
    const confirmed = confirm('Are you sure you want to delete this employee?');
    if (!confirmed) return;
    const url = `https://localhost:7213/api/Employees/${id}`;
    this.http.delete<void>(url, { observe: 'response' }).subscribe({
      next: (resp: any) => {
        if (resp && (resp.status === 204 || resp.status === 200)) {
          console.log('Employee deleted successfully');
        } else {
          console.log('Delete response:', resp);
        }
        this.getEmployeeRecords();
        this.resetForm();
      },
      error: (err) => {
        console.error('Error deleting employee:', err);
      }
    });
  }

  resetForm() {
    this.currentEmployee = this.createEmptyEmployeeRecord();
    this.formTitle = 'Add Employee';
  }
}
