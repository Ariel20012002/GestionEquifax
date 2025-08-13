import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RolEstadoSeguimientoComponent } from './rol-estado-seguimiento.component';

describe('RolEstadoSeguimientoComponent', () => {
  let component: RolEstadoSeguimientoComponent;
  let fixture: ComponentFixture<RolEstadoSeguimientoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RolEstadoSeguimientoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RolEstadoSeguimientoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
