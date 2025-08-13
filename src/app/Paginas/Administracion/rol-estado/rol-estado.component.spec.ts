import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RolEstadoComponent } from './rol-estado.component';

describe('RolEstadoComponent', () => {
  let component: RolEstadoComponent;
  let fixture: ComponentFixture<RolEstadoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RolEstadoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RolEstadoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
