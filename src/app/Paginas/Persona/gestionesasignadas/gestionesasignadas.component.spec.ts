import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GestionesasignadasComponent } from './gestionesasignadas.component';

describe('GestionesasignadasComponent', () => {
  let component: GestionesasignadasComponent;
  let fixture: ComponentFixture<GestionesasignadasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [GestionesasignadasComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GestionesasignadasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
