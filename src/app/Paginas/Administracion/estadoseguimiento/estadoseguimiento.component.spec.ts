import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EstadoseguimientoComponent } from './estadoseguimiento.component';

describe('EstadoseguimientoComponent', () => {
  let component: EstadoseguimientoComponent;
  let fixture: ComponentFixture<EstadoseguimientoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EstadoseguimientoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EstadoseguimientoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
