import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClientecontratoComponent } from './clientecontrato.component';

describe('ClientecontratoComponent', () => {
  let component: ClientecontratoComponent;
  let fixture: ComponentFixture<ClientecontratoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ClientecontratoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClientecontratoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
