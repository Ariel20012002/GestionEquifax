import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GestionesrealizadasComponent } from './gestionesrealizadas.component';

describe('GestionesrealizadasComponent', () => {
  let component: GestionesrealizadasComponent;
  let fixture: ComponentFixture<GestionesrealizadasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [GestionesrealizadasComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GestionesrealizadasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
