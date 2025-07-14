import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PlanservicioComponent } from './planservicio.component';

describe('PlanservicioComponent', () => {
  let component: PlanservicioComponent;
  let fixture: ComponentFixture<PlanservicioComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PlanservicioComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PlanservicioComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
