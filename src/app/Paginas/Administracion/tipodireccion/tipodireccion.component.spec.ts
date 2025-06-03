import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TipodireccionComponent } from './tipodireccion.component';

describe('TipodireccionComponent', () => {
  let component: TipodireccionComponent;
  let fixture: ComponentFixture<TipodireccionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TipodireccionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TipodireccionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
