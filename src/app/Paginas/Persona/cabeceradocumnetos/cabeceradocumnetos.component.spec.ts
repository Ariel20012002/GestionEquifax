import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CabeceradocumnetosComponent } from './cabeceradocumnetos.component';

describe('CabeceradocumnetosComponent', () => {
  let component: CabeceradocumnetosComponent;
  let fixture: ComponentFixture<CabeceradocumnetosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CabeceradocumnetosComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CabeceradocumnetosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
